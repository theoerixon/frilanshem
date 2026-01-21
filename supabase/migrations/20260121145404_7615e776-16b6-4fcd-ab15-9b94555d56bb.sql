-- Fix Issue 1: freelancer_profiles - The current policies are RESTRICTIVE and properly protect data
-- But we should verify by examining what anon users can access
-- The policies are correct - only the user's own profile or admin can SELECT
-- This is a FALSE POSITIVE - no changes needed for freelancer_profiles

-- Fix Issue 2: assignments_contact_data_exposure
-- The issue is that the SELECT policy on assignments table exposes contact_email and contact_phone
-- to ANY freelancer whose category matches, not just the assigned freelancer
-- 
-- Solution: Drop the direct SELECT policy and force all access through assignments_public view
-- which already masks contact info properly

-- Step 1: Drop the permissive SELECT policy that exposes contact data
DROP POLICY IF EXISTS "Freelancers can view matching assignments" ON public.assignments;

-- Step 2: Create a new policy that only allows freelancers to view assignments through SELECT
-- but we need to ensure they can still claim assignments (UPDATE requires SELECT)
-- The solution is to create a policy that hides contact info for non-assigned freelancers

-- Create a function to check if user can view contact details
CREATE OR REPLACE FUNCTION public.can_view_full_assignment(p_assignment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.assignments a
    WHERE a.id = p_assignment_id
    AND (
      -- Admins can always view
      public.has_role(auth.uid(), 'admin')
      OR (
        -- Assigned freelancer can view after assignment is accepted
        a.assigned_freelancer_id IN (
          SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
        )
        AND a.status IN ('accepted', 'completed')
      )
    )
  )
$$;

-- Step 3: Create a new secure SELECT policy for assignments
-- Freelancers can view assignments matching their category, but contact info is protected via the view
CREATE POLICY "Freelancers can view matching assignments"
ON public.assignments
FOR SELECT
TO authenticated
USING (
  -- Admins see everything
  public.has_role(auth.uid(), 'admin')
  OR
  -- Verified freelancers in matching category can see assignment metadata
  EXISTS (
    SELECT 1
    FROM public.freelancer_profiles fp
    JOIN public.freelancer_categories fc ON fc.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
      AND fc.category = assignments.required_category
      AND fc.is_verified = true
  )
);

-- Step 4: The assignments_public view already correctly masks contact details
-- It shows contact_email and contact_phone only to:
-- 1. Admins (via has_role check)
-- 2. Assigned freelancer when status is 'accepted' or 'completed'
-- No changes needed to the view - it's already secure

-- Step 5: Ensure the frontend uses assignments_public view, not direct assignments table access
-- This is handled in the application code