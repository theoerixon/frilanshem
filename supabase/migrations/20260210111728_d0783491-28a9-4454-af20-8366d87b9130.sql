
-- Create notification preferences table
CREATE TABLE public.freelancer_notification_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  county TEXT,
  municipality TEXT,
  city TEXT,
  category public.freelancer_category,
  notify_email BOOLEAN NOT NULL DEFAULT true,
  notify_sms BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.freelancer_notification_preferences ENABLE ROW LEVEL SECURITY;

-- Freelancers can read their own preferences
CREATE POLICY "Freelancers can view own notification preferences"
ON public.freelancer_notification_preferences
FOR SELECT
USING (
  freelancer_id IN (
    SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
  )
);

-- Freelancers can insert their own preferences
CREATE POLICY "Freelancers can create own notification preferences"
ON public.freelancer_notification_preferences
FOR INSERT
WITH CHECK (
  freelancer_id IN (
    SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
  )
);

-- Freelancers can update their own preferences
CREATE POLICY "Freelancers can update own notification preferences"
ON public.freelancer_notification_preferences
FOR UPDATE
USING (
  freelancer_id IN (
    SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
  )
);

-- Freelancers can delete their own preferences
CREATE POLICY "Freelancers can delete own notification preferences"
ON public.freelancer_notification_preferences
FOR DELETE
USING (
  freelancer_id IN (
    SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_freelancer_notification_preferences_updated_at
BEFORE UPDATE ON public.freelancer_notification_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
