CREATE OR REPLACE FUNCTION public.claim_trial_spot()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_used int;
  current_limit int;
  calling_user_id uuid;
  already_has_sub boolean;
BEGIN
  calling_user_id := auth.uid();
  
  SELECT EXISTS (
    SELECT 1 FROM freelancer_subscriptions fs
    JOIN freelancer_profiles fp ON fp.id = fs.freelancer_id
    WHERE fp.user_id = calling_user_id
      AND fs.status IN ('active', 'trialing')
  ) INTO already_has_sub;
  
  IF already_has_sub THEN
    RETURN true;
  END IF;

  SELECT (value->>'used')::int, (value->>'limit')::int
  INTO current_used, current_limit
  FROM platform_settings
  WHERE key = 'trial_usage'
  FOR UPDATE;

  IF current_used >= current_limit THEN
    RETURN false;
  END IF;

  UPDATE platform_settings
  SET value = jsonb_set(value, '{used}', to_jsonb(current_used + 1)),
      updated_at = now()
  WHERE key = 'trial_usage';

  RETURN true;
END;
$$;