-- Create subscription plan enum
CREATE TYPE public.subscription_plan AS ENUM ('bas', 'premium');

-- Create freelancer_subscriptions table
CREATE TABLE public.freelancer_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  plan subscription_plan NOT NULL,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(freelancer_id)
);

-- Create monthly_assignment_usage table to track accepted assignments per month
CREATE TABLE public.monthly_assignment_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL, -- Format: YYYY-MM
  accepted_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(freelancer_id, month_year)
);

-- Create community_messages table for Premium chat
CREATE TABLE public.community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.freelancer_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_assignment_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;

-- RLS policies for freelancer_subscriptions
CREATE POLICY "Admins can manage all subscriptions"
ON public.freelancer_subscriptions FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can view own subscription"
ON public.freelancer_subscriptions FOR SELECT
USING (freelancer_id IN (
  SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
));

-- RLS policies for monthly_assignment_usage
CREATE POLICY "Admins can manage all usage"
ON public.monthly_assignment_usage FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can view own usage"
ON public.monthly_assignment_usage FOR SELECT
USING (freelancer_id IN (
  SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
));

-- RLS policies for community_messages
CREATE POLICY "Admins can manage all community messages"
ON public.community_messages FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Premium subscribers can view community messages"
ON public.community_messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.freelancer_subscriptions fs
    JOIN public.freelancer_profiles fp ON fs.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
    AND fs.plan = 'premium'
    AND fs.status = 'active'
  )
);

CREATE POLICY "Premium subscribers can insert community messages"
ON public.community_messages FOR INSERT
WITH CHECK (
  freelancer_id IN (
    SELECT fp.id FROM public.freelancer_profiles fp
    JOIN public.freelancer_subscriptions fs ON fs.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
    AND fs.plan = 'premium'
    AND fs.status = 'active'
  )
);

-- Function to check if freelancer can accept more assignments
CREATE OR REPLACE FUNCTION public.can_accept_assignment(p_freelancer_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan subscription_plan;
  v_current_count INTEGER;
  v_current_month TEXT;
BEGIN
  -- Get current subscription plan
  SELECT plan INTO v_plan
  FROM freelancer_subscriptions
  WHERE freelancer_id = p_freelancer_id
  AND status = 'active';
  
  -- No active subscription = cannot accept
  IF v_plan IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Premium = unlimited
  IF v_plan = 'premium' THEN
    RETURN TRUE;
  END IF;
  
  -- Bas = max 3 per month
  v_current_month := TO_CHAR(NOW(), 'YYYY-MM');
  
  SELECT COALESCE(accepted_count, 0) INTO v_current_count
  FROM monthly_assignment_usage
  WHERE freelancer_id = p_freelancer_id
  AND month_year = v_current_month;
  
  RETURN COALESCE(v_current_count, 0) < 3;
END;
$$;

-- Function to increment assignment usage
CREATE OR REPLACE FUNCTION public.increment_assignment_usage(p_freelancer_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_month TEXT;
BEGIN
  v_current_month := TO_CHAR(NOW(), 'YYYY-MM');
  
  INSERT INTO monthly_assignment_usage (freelancer_id, month_year, accepted_count)
  VALUES (p_freelancer_id, v_current_month, 1)
  ON CONFLICT (freelancer_id, month_year)
  DO UPDATE SET 
    accepted_count = monthly_assignment_usage.accepted_count + 1,
    updated_at = NOW();
END;
$$;

-- Function to check if user has premium subscription
CREATE OR REPLACE FUNCTION public.has_premium_subscription(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM freelancer_subscriptions fs
    JOIN freelancer_profiles fp ON fs.freelancer_id = fp.id
    WHERE fp.user_id = p_user_id
    AND fs.plan = 'premium'
    AND fs.status = 'active'
  )
$$;

-- Add triggers for updated_at
CREATE TRIGGER update_freelancer_subscriptions_updated_at
  BEFORE UPDATE ON public.freelancer_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_monthly_assignment_usage_updated_at
  BEFORE UPDATE ON public.monthly_assignment_usage
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for community messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_messages;