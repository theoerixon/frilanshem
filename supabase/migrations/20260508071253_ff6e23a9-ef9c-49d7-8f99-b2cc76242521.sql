ALTER TABLE public.custom_email_verifications
  DROP CONSTRAINT IF EXISTS custom_email_verifications_code_4_digits;
ALTER TABLE public.custom_email_verifications
  ADD CONSTRAINT custom_email_verifications_code_4_digits
  CHECK (code ~ '^[0-9]{4}$');