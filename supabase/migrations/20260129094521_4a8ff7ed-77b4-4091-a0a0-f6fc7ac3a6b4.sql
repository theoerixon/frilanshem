-- Add status check to ensure freelancers can only accept new assignments when previous is completed
-- Also add proper indexes for performance

-- Create index for faster status lookups
CREATE INDEX IF NOT EXISTS idx_assignments_status ON public.assignments(status);
CREATE INDEX IF NOT EXISTS idx_assignments_freelancer_status ON public.assignments(assigned_freelancer_id, status);

-- Create function to check if freelancer has incomplete assignments
CREATE OR REPLACE FUNCTION public.has_incomplete_assignment(p_freelancer_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.assignments
    WHERE assigned_freelancer_id = p_freelancer_id
    AND status = 'accepted'
  )
$$;

-- Update the RLS policy for claiming assignments to check for incomplete assignments
DROP POLICY IF EXISTS "Freelancers can claim pending assignments" ON public.assignments;

CREATE POLICY "Freelancers can claim pending assignments"
ON public.assignments
FOR UPDATE
USING (
  (status = 'pending')
  AND (assigned_freelancer_id IS NULL)
  AND (EXISTS (
    SELECT 1
    FROM freelancer_profiles fp
    JOIN freelancer_categories fc ON fc.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
    AND fc.category = assignments.required_category
    AND fc.is_verified = true
  ))
  AND NOT public.has_incomplete_assignment(
    (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid() LIMIT 1)
  )
)
WITH CHECK (
  (status = 'accepted')
  AND (assigned_freelancer_id IN (
    SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
  ))
);