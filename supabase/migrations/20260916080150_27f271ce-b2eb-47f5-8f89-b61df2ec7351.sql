CREATE OR REPLACE FUNCTION public.claim_trial_spot_for_user(_user_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  already_has_sub boolean;
  has_profile boolean;
BEGIN
  IF _user_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (SELECT 1 FROM freelancer_profiles fp WHERE fp.user_id = _user_id)
  INTO has_profile;

  IF NOT has_profile THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM freelancer_subscriptions fs
    JOIN freelancer_profiles fp ON fp.id = fs.freelancer_id
    WHERE fp.user_id = _user_id
  ) INTO already_has_sub;

  IF already_has_sub THEN
    RETURN false;
  END IF;

  UPDATE platform_settings
  SET value = jsonb_set(value, '{used}', to_jsonb(COALESCE((value->>'used')::int, 0) + 1)),
      updated_at = now()
  WHERE key = 'trial_usage';

  RETURN true;
END;
$function$;