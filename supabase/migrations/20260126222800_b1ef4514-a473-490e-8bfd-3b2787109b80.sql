-- Payment status enum
CREATE TYPE public.payment_status AS ENUM (
  'created',
  'pending',
  'paid',
  'sent_to_payroll',
  'paid_out',
  'refunded',
  'disputed',
  'failed'
);

-- Payout request status enum
CREATE TYPE public.payout_request_status AS ENUM (
  'pending',
  'sent',
  'confirmed',
  'failed',
  'cancelled'
);

-- Webhook event type enum
CREATE TYPE public.webhook_event_type AS ENUM (
  'checkout.session.completed',
  'payment_intent.succeeded',
  'payment_intent.payment_failed',
  'charge.refunded',
  'charge.dispute.created',
  'charge.dispute.closed'
);

-- Payments table - stores all Stripe payments
CREATE TABLE public.payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE RESTRICT,
  agreement_id UUID NOT NULL REFERENCES public.binding_agreements(id) ON DELETE RESTRICT,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE RESTRICT,
  
  -- Stripe references
  stripe_payment_intent_id TEXT UNIQUE,
  stripe_checkout_session_id TEXT UNIQUE,
  stripe_charge_id TEXT,
  
  -- Amounts in SEK (öre - smallest currency unit)
  gross_amount INTEGER NOT NULL,
  platform_fee INTEGER NOT NULL,
  net_amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'sek',
  
  -- Customer info (snapshot at payment time)
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  
  -- Status tracking
  status public.payment_status NOT NULL DEFAULT 'created',
  
  -- Refund tracking
  refunded_amount INTEGER DEFAULT 0,
  refund_reason TEXT,
  
  -- Dispute tracking
  dispute_id TEXT,
  dispute_reason TEXT,
  dispute_status TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  paid_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Payout requests - tracks API calls to external payroll company
CREATE TABLE public.payout_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  payment_id UUID NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  
  -- Request details
  status public.payout_request_status NOT NULL DEFAULT 'pending',
  attempt_count INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  
  -- API request/response data
  request_payload JSONB NOT NULL,
  response_payload JSONB,
  error_message TEXT,
  
  -- External reference from payroll company
  external_reference TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  sent_at TIMESTAMP WITH TIME ZONE,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  next_retry_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Webhook events - logs all Stripe webhooks for audit
CREATE TABLE public.webhook_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- Stripe event info
  stripe_event_id TEXT NOT NULL UNIQUE,
  event_type public.webhook_event_type NOT NULL,
  
  -- Related entities
  payment_id UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  
  -- Event data
  payload JSONB NOT NULL,
  
  -- Processing status
  processed BOOLEAN NOT NULL DEFAULT false,
  processed_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Platform settings for fee configuration
CREATE TABLE public.platform_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  description TEXT,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default platform fee settings (8% minimum, 12% maximum)
INSERT INTO public.platform_settings (key, value, description) VALUES
('platform_fee_percentage', '{"min": 8, "max": 12, "default": 10}'::jsonb, 'Platform fee percentage range'),
('payroll_api_url', '{"url": "", "enabled": false}'::jsonb, 'External payroll company API configuration');

-- Enable RLS on all tables
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
CREATE POLICY "Admins can manage all payments"
ON public.payments FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can view own payments"
ON public.payments FOR SELECT
USING (freelancer_id IN (
  SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
));

-- RLS Policies for payout_requests
CREATE POLICY "Admins can manage all payout requests"
ON public.payout_requests FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can view own payout requests"
ON public.payout_requests FOR SELECT
USING (payment_id IN (
  SELECT p.id FROM public.payments p
  JOIN public.freelancer_profiles fp ON p.freelancer_id = fp.id
  WHERE fp.user_id = auth.uid()
));

-- RLS Policies for webhook_events
CREATE POLICY "Admins can view all webhook events"
ON public.webhook_events FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for platform_settings
CREATE POLICY "Admins can manage platform settings"
ON public.platform_settings FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can view platform settings"
ON public.platform_settings FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Update triggers
CREATE TRIGGER update_payments_updated_at
BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payout_requests_updated_at
BEFORE UPDATE ON public.payout_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_platform_settings_updated_at
BEFORE UPDATE ON public.platform_settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_payments_conversation_id ON public.payments(conversation_id);
CREATE INDEX idx_payments_freelancer_id ON public.payments(freelancer_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_stripe_payment_intent_id ON public.payments(stripe_payment_intent_id);
CREATE INDEX idx_payout_requests_payment_id ON public.payout_requests(payment_id);
CREATE INDEX idx_payout_requests_status ON public.payout_requests(status);
CREATE INDEX idx_webhook_events_stripe_event_id ON public.webhook_events(stripe_event_id);
CREATE INDEX idx_webhook_events_payment_id ON public.webhook_events(payment_id);

-- Function to calculate platform fee
CREATE OR REPLACE FUNCTION public.calculate_platform_fee(gross_amount INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  fee_settings JSONB;
  fee_percentage DECIMAL;
BEGIN
  SELECT value INTO fee_settings FROM platform_settings WHERE key = 'platform_fee_percentage';
  fee_percentage := COALESCE((fee_settings->>'default')::DECIMAL, 10) / 100;
  RETURN FLOOR(gross_amount * fee_percentage);
END;
$$;

-- Function to create payment record
CREATE OR REPLACE FUNCTION public.create_payment_for_agreement(
  p_agreement_id UUID,
  p_stripe_checkout_session_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_agreement binding_agreements%ROWTYPE;
  v_conversation conversations%ROWTYPE;
  v_payment_id UUID;
  v_gross_amount INTEGER;
  v_platform_fee INTEGER;
  v_net_amount INTEGER;
BEGIN
  -- Get agreement details
  SELECT * INTO v_agreement FROM binding_agreements WHERE id = p_agreement_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Agreement not found';
  END IF;
  
  -- Get conversation details
  SELECT * INTO v_conversation FROM conversations WHERE id = v_agreement.conversation_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
  
  -- Calculate amounts (convert to öre)
  v_gross_amount := (v_agreement.final_amount * 100)::INTEGER;
  v_platform_fee := calculate_platform_fee(v_gross_amount);
  v_net_amount := v_gross_amount - v_platform_fee;
  
  -- Create payment record
  INSERT INTO payments (
    conversation_id,
    agreement_id,
    freelancer_id,
    stripe_checkout_session_id,
    gross_amount,
    platform_fee,
    net_amount,
    customer_name,
    customer_email,
    status
  ) VALUES (
    v_conversation.id,
    p_agreement_id,
    v_conversation.freelancer_id,
    p_stripe_checkout_session_id,
    v_gross_amount,
    v_platform_fee,
    v_net_amount,
    v_conversation.customer_name,
    v_conversation.customer_email,
    'pending'
  )
  RETURNING id INTO v_payment_id;
  
  RETURN v_payment_id;
END;
$$;