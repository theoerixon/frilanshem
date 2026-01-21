-- Fix the view to use SECURITY INVOKER (default) and properly handle the auth context
-- The previous view works correctly because it uses has_role() which is SECURITY DEFINER
-- This is actually the intended behavior, but we can make it more explicit

-- Drop and recreate the view without SECURITY DEFINER 
-- The view itself runs as INVOKER by default, and the has_role() function provides the security context
DROP VIEW IF EXISTS public.assignments_public;

CREATE VIEW public.assignments_public 
WITH (security_invoker = true) AS
SELECT
  a.id,
  a.title,
  a.description,
  a.company_name,
  a.required_category,
  a.budget_range,
  a.deadline,
  a.status,
  a.assigned_freelancer_id,
  a.created_at,
  a.updated_at,
  a.accepted_at,
  a.declined_at,
  -- Only show contact info to admins or the assigned freelancer after acceptance
  CASE 
    WHEN public.has_role(auth.uid(), 'admin') THEN a.contact_email
    WHEN a.assigned_freelancer_id IN (
      SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
    ) AND a.status IN ('accepted', 'completed') THEN a.contact_email
    ELSE NULL
  END as contact_email,
  CASE 
    WHEN public.has_role(auth.uid(), 'admin') THEN a.contact_phone
    WHEN a.assigned_freelancer_id IN (
      SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
    ) AND a.status IN ('accepted', 'completed') THEN a.contact_phone
    ELSE NULL
  END as contact_phone
FROM public.assignments a;

-- Grant access to the view
GRANT SELECT ON public.assignments_public TO authenticated;
GRANT SELECT ON public.assignments_public TO anon;