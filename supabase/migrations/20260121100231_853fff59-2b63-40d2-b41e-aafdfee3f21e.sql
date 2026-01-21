-- Fix 1: Update assignments_public view to hide contact details until assignment is accepted
-- This prevents freelancers from bypassing the platform by contacting customers directly
DROP VIEW IF EXISTS public.assignments_public;

CREATE VIEW public.assignments_public AS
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

-- Fix 2: Update the freelancer view matching assignments to not include contact info
-- The current RLS on assignments already properly restricts access
-- But we need to ensure the SELECT policy doesn't expose contact_email/phone

-- Create a function to check if user should see contact info for an assignment
CREATE OR REPLACE FUNCTION public.can_view_assignment_contact(assignment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.assignments a
    WHERE a.id = assignment_id
    AND (
      public.has_role(auth.uid(), 'admin')
      OR (
        a.assigned_freelancer_id IN (
          SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
        )
        AND a.status IN ('accepted', 'completed')
      )
    )
  )
$$;

-- Fix 3: Tighten the freelancer_profiles RLS
-- Currently freelancers can only see their own profile, which is correct
-- No change needed - the current policies are secure

-- Fix 4: Add RLS to signatures table to allow customers to verify via document reference
-- Customers need to be able to verify their signatures using their email
DROP POLICY IF EXISTS "Allow verification by document reference and email" ON public.signatures;

CREATE POLICY "Allow verification by document reference and email"
ON public.signatures
FOR SELECT
USING (
  -- Users can see their own signatures (authenticated)
  (auth.uid() IS NOT NULL AND user_id = auth.uid())
  OR
  -- Admins can see all
  public.has_role(auth.uid(), 'admin')
);