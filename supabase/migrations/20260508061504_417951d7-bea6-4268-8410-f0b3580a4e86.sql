-- Create custom email verification table for 4-digit codes
CREATE TABLE public.custom_email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'signup',
  used BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.custom_email_verifications ENABLE ROW LEVEL SECURITY;

-- Only allow service role access (via Edge Functions)
CREATE POLICY "Service role can manage verifications"
ON public.custom_email_verifications
FOR ALL
TO authenticated
USING (false)
WITH CHECK (false);

-- Add indexes for performance
CREATE INDEX idx_custom_email_verifications_email ON public.custom_email_verifications(email);
CREATE INDEX idx_custom_email_verifications_user_id ON public.custom_email_verifications(user_id);
CREATE INDEX idx_custom_email_verifications_code ON public.custom_email_verifications(code);
