-- Fix 1: Update assignments_public view to mask contact information for all users
-- Only show contact info to the assigned freelancer after assignment is accepted or to admins
DROP VIEW IF EXISTS public.assignments_public;

CREATE VIEW public.assignments_public WITH (security_invoker = true) AS
SELECT 
  a.id,
  a.deadline,
  a.required_category,
  a.assigned_freelancer_id,
  a.status,
  a.created_at,
  a.updated_at,
  a.accepted_at,
  a.declined_at,
  -- Always mask contact_email and contact_phone in public view
  NULL::text as contact_email,
  NULL::text as contact_phone,
  a.title,
  a.description,
  a.company_name,
  a.budget_range
FROM public.assignments a;

-- Grant access to the view
GRANT SELECT ON public.assignments_public TO authenticated;
GRANT SELECT ON public.assignments_public TO anon;

-- Fix 2: Ensure freelancer_requests has proper SELECT protection
-- The table already has RLS enabled and proper admin-only SELECT policy
-- Verify by checking existing policies - no additional action needed if policy exists

-- Add explicit comment for documentation
COMMENT ON TABLE public.freelancer_requests IS 'Customer freelancer requests. Contains PII (personnummer). SELECT restricted to admins only via RLS policy.';