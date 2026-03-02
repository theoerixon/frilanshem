CREATE OR REPLACE FUNCTION public.claim_trial_spot()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_used int;
  current_limit int;
BEGIN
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