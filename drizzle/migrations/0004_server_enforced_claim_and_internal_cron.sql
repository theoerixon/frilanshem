DROP POLICY IF EXISTS "Freelancers can claim pending assignments" ON public.assignments;
CREATE POLICY "Freelancers can claim pending assignments"
ON public.assignments
FOR UPDATE
USING (
  (status = 'pending')
  AND (assigned_freelancer_id IS NULL)
  AND (EXISTS (
    SELECT 1 FROM freelancer_profiles fp
    JOIN freelancer_categories fc ON fc.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid() AND fc.category = assignments.required_category AND fc.is_verified = true
  ))
  AND NOT public.has_incomplete_assignment((SELECT id FROM freelancer_profiles WHERE user_id = auth.uid() LIMIT 1))
)
WITH CHECK (
  (status = 'accepted')
  AND (assigned_freelancer_id IN (SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()))
  AND NOT public.has_incomplete_assignment_excluding((SELECT id FROM freelancer_profiles WHERE user_id = auth.uid() LIMIT 1), id)
  AND public.can_accept_assignment(assigned_freelancer_id)
);

SELECT cron.schedule('check-expiring-assignments', '0 */6 * * *', $cron$
  SELECT net.http_post(
    url := 'https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/check-expiring-assignments',
    headers := jsonb_build_object('Content-Type','application/json','x-internal-key',(SELECT value FROM public.internal_secrets WHERE key = 'internal_api_key')),
    body := '{}'::jsonb
  );
$cron$);