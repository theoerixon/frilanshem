CREATE OR REPLACE FUNCTION public.has_incomplete_assignment_excluding(p_freelancer_id uuid, p_exclude_assignment_id uuid)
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
      AND id <> p_exclude_assignment_id
  )
$$;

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
  AND NOT public.has_incomplete_assignment_excluding(
    (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid() LIMIT 1),
    assignments.id
  )
);

DROP POLICY IF EXISTS "Deny all access to internal_secrets" ON public.internal_secrets;
CREATE POLICY "Deny all access to internal_secrets"
ON public.internal_secrets
FOR ALL
USING (false)
WITH CHECK (false);

REVOKE ALL ON public.internal_secrets FROM anon, authenticated;
GRANT ALL ON public.internal_secrets TO service_role;