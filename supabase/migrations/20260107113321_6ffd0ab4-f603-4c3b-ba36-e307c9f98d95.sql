-- Allow anonymous signature inserts for registration flow
-- The signature will be linked to email/name instead of user_id
CREATE POLICY "Allow registration signatures"
ON public.signatures
FOR INSERT
WITH CHECK (user_id IS NULL AND signer_email IS NOT NULL);