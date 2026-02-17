
-- Fix: Make the public insert policy on freelancer_requests PERMISSIVE instead of RESTRICTIVE
DROP POLICY "Anyone can submit a request" ON public.freelancer_requests;
CREATE POLICY "Anyone can submit a request"
  ON public.freelancer_requests
  FOR INSERT
  WITH CHECK (true);
