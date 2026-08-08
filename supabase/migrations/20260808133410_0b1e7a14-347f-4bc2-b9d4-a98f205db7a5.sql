CREATE OR REPLACE FUNCTION public.get_my_watch_email_status(p_limit integer DEFAULT 5)
RETURNS TABLE(message_id text, status text, error_message text, created_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH me AS (
    SELECT lower(email) AS email
    FROM public.freelancer_profiles
    WHERE user_id = auth.uid()
    LIMIT 1
  ), latest AS (
    SELECT DISTINCT ON (l.message_id) l.message_id, l.status, l.error_message, l.created_at
    FROM public.email_send_log l, me
    WHERE l.template_name = 'assignment_watch'
      AND lower(l.recipient_email) = me.email
      AND l.message_id IS NOT NULL
    ORDER BY l.message_id, l.created_at DESC
  )
  SELECT message_id, status, error_message, created_at
  FROM latest
  ORDER BY created_at DESC
  LIMIT GREATEST(COALESCE(p_limit, 5), 1);
$$;

GRANT EXECUTE ON FUNCTION public.get_my_watch_email_status(integer) TO authenticated;