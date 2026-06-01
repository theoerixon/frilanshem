
-- 1) Restrict sensitive columns on assignments from client roles.
-- contact_email/phone and confirmation_token must not be readable by freelancers
-- (matching freelancers can SELECT pending rows; Realtime broadcasts respect column privileges).
-- The public-facing app already reads from the assignments_public view which nullifies these fields.
REVOKE SELECT (contact_email, contact_phone, confirmation_token) ON public.assignments FROM anon, authenticated;

-- 2) Tighten chat-attachments INSERT: require the uploader is a freelancer
-- who owns at least one conversation, instead of any authenticated user.
DROP POLICY IF EXISTS "Authenticated users can upload chat attachments" ON storage.objects;

CREATE POLICY "Conversation freelancers can upload chat attachments"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'chat-attachments'
  AND EXISTS (
    SELECT 1 FROM public.conversations c
    JOIN public.freelancer_profiles fp ON fp.id = c.freelancer_id
    WHERE fp.user_id = auth.uid()
  )
);
