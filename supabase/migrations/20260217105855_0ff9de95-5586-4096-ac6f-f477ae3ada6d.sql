
-- Grant necessary permissions for freelancer_requests
-- Anon needs INSERT for public form submissions
GRANT INSERT ON public.freelancer_requests TO anon;
-- Authenticated (admin) needs full access, handled via RLS
GRANT ALL ON public.freelancer_requests TO authenticated;

-- Also check and fix contact_submissions grants
GRANT INSERT ON public.contact_submissions TO anon;
GRANT ALL ON public.contact_submissions TO authenticated;
