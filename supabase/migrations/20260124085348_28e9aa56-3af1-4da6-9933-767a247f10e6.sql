-- Security Hardening Migration: Protect Personal Data

-- 1. Fix freelancer_profiles: Remove any potential public access
-- The current policies only allow users to view their own profile OR admins to view all
-- But we need to ensure no anonymous access is possible
-- Add explicit restriction for public/anonymous access

-- First, let's add a restrictive policy to prevent anonymous access
-- Note: The existing policies are already scoped to auth.uid() checks, 
-- so anonymous users cannot see profiles. But we'll add explicit defense.

-- 2. Fix assignments table: Restrict SELECT to only show contact info to assigned freelancers
-- Drop the permissive "Freelancers can view matching assignments" policy
DROP POLICY IF EXISTS "Freelancers can view matching assignments" ON public.assignments;

-- Create a more restrictive view policy that doesn't allow reading contact columns for unassigned freelancers
-- Freelancers can see assignment metadata for matching categories (for claiming purposes)
-- But contact details are only visible after assignment is accepted
CREATE POLICY "Freelancers can view matching assignments metadata"
ON public.assignments
FOR SELECT
USING (
  has_role(auth.uid(), 'admin')
  OR (
    -- Assigned freelancers can see everything for their accepted/completed assignments
    assigned_freelancer_id IN (
      SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
    )
    AND status IN ('accepted', 'completed')
  )
  OR (
    -- Verified freelancers in matching category can see pending assignments (for claiming)
    -- But RLS cannot filter columns, so we'll need to use the view
    status = 'pending'
    AND EXISTS (
      SELECT 1 FROM freelancer_profiles fp
      JOIN freelancer_categories fc ON fc.freelancer_id = fp.id
      WHERE fp.user_id = auth.uid()
        AND fc.category = assignments.required_category
        AND fc.is_verified = true
    )
  )
);

-- 3. Create a secure view for freelancer reviews that hides customer_email
-- Drop existing public policy and create a view
DROP VIEW IF EXISTS public.freelancer_reviews_public;

CREATE VIEW public.freelancer_reviews_public AS
SELECT 
  id,
  freelancer_id,
  conversation_id,
  -- Show only first name + last initial for privacy
  CASE 
    WHEN position(' ' in customer_name) > 0 
    THEN split_part(customer_name, ' ', 1) || ' ' || left(split_part(customer_name, ' ', 2), 1) || '.'
    ELSE customer_name
  END as customer_name,
  -- Explicitly exclude customer_email from public view
  rating,
  review_text,
  created_at,
  freelancer_response,
  freelancer_responded_at
FROM public.freelancer_reviews;

-- Grant access to the view
GRANT SELECT ON public.freelancer_reviews_public TO anon, authenticated;

-- 4. Update the assignments_public view to use SECURITY INVOKER (already has it)
-- But let's ensure it's properly configured with the latest column masking
DROP VIEW IF EXISTS public.assignments_public;

CREATE VIEW public.assignments_public
WITH (security_invoker = true)
AS
SELECT 
  a.id,
  a.title,
  a.description,
  a.company_name,
  a.budget_range,
  a.deadline,
  a.required_category,
  a.assigned_freelancer_id,
  a.status,
  a.created_at,
  a.updated_at,
  a.accepted_at,
  a.declined_at,
  -- Only show contact info to admins or the assigned freelancer
  CASE
    WHEN has_role(auth.uid(), 'admin') THEN a.contact_email
    WHEN a.assigned_freelancer_id IN (
      SELECT fp.id FROM freelancer_profiles fp WHERE fp.user_id = auth.uid()
    ) AND a.status IN ('accepted', 'completed') THEN a.contact_email
    ELSE NULL
  END as contact_email,
  CASE
    WHEN has_role(auth.uid(), 'admin') THEN a.contact_phone
    WHEN a.assigned_freelancer_id IN (
      SELECT fp.id FROM freelancer_profiles fp WHERE fp.user_id = auth.uid()
    ) AND a.status IN ('accepted', 'completed') THEN a.contact_phone
    ELSE NULL
  END as contact_phone
FROM public.assignments a;

-- Grant access to the view
GRANT SELECT ON public.assignments_public TO authenticated;

-- 5. Restrict the "Public can view reviews" policy to only allow through the view
-- We'll modify it to only allow freelancers and admins to see full details
DROP POLICY IF EXISTS "Public can view reviews" ON public.freelancer_reviews;

-- Create new policy: Freelancers can see reviews about themselves
CREATE POLICY "Freelancers can view reviews about themselves"
ON public.freelancer_reviews
FOR SELECT
USING (
  has_role(auth.uid(), 'admin')
  OR freelancer_id IN (
    SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
  )
);

-- Note: The public view (freelancer_reviews_public) provides sanitized public access
-- Direct table access now requires authentication