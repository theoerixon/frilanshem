-- Fix 1: Add RLS policy for freelancers to claim pending assignments
-- This allows verified freelancers to update pending assignments they're qualified for
CREATE POLICY "Freelancers can claim pending assignments"
  ON public.assignments FOR UPDATE
  USING (
    status = 'pending'
    AND assigned_freelancer_id IS NULL
    AND EXISTS (
      SELECT 1 FROM public.freelancer_profiles fp
      JOIN public.freelancer_categories fc ON fc.freelancer_id = fp.id
      WHERE fp.user_id = auth.uid()
        AND fc.category = assignments.required_category
        AND fc.is_verified = true
    )
  )
  WITH CHECK (
    status = 'accepted'
    AND assigned_freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

-- Fix 2: Create a secure view for assignments that hides contact info until assigned
-- This prevents freelancers from seeing client contact details before accepting
CREATE VIEW public.assignments_public
WITH (security_invoker=on) AS
  SELECT 
    id,
    title,
    description,
    company_name,
    -- Only show contact info if the freelancer is assigned to this assignment
    CASE 
      WHEN assigned_freelancer_id IN (
        SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
      ) OR public.has_role(auth.uid(), 'admin')
      THEN contact_email
      ELSE NULL
    END as contact_email,
    CASE 
      WHEN assigned_freelancer_id IN (
        SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
      ) OR public.has_role(auth.uid(), 'admin')
      THEN contact_phone
      ELSE NULL
    END as contact_phone,
    required_category,
    budget_range,
    deadline,
    status,
    assigned_freelancer_id,
    accepted_at,
    declined_at,
    created_at,
    updated_at
  FROM public.assignments;