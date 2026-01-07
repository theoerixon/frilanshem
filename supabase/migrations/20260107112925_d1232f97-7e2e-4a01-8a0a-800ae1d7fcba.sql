-- Create signatures table for storing e-signatures
CREATE TABLE public.signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  document_reference TEXT NOT NULL,
  signature_data TEXT NOT NULL,
  signer_name TEXT NOT NULL,
  signer_email TEXT,
  ip_address TEXT,
  user_agent TEXT,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.signatures ENABLE ROW LEVEL SECURITY;

-- Users can view their own signatures
CREATE POLICY "Users can view own signatures"
ON public.signatures
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create signatures (authenticated)
CREATE POLICY "Authenticated users can create signatures"
ON public.signatures
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can view all signatures
CREATE POLICY "Admins can view all signatures"
ON public.signatures
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create index for faster lookups
CREATE INDEX idx_signatures_user_id ON public.signatures(user_id);
CREATE INDEX idx_signatures_document_reference ON public.signatures(document_reference);