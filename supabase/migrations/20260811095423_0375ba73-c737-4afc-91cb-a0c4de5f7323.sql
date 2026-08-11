-- 1) Internal secrets store (no RLS policies => default deny to all clients)
CREATE TABLE IF NOT EXISTS public.internal_secrets (
  key text PRIMARY KEY,
  value text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.internal_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.internal_secrets FROM anon, authenticated;
GRANT ALL ON public.internal_secrets TO service_role;

INSERT INTO public.internal_secrets (key, value)
VALUES ('internal_api_key', encode(gen_random_bytes(32), 'hex'))
ON CONFLICT (key) DO NOTHING;

-- 2) DB trigger authenticates itself when calling the notify edge function
CREATE OR REPLACE FUNCTION public.notify_freelancers_new_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_key text;
BEGIN
  IF NEW.status = 'pending' THEN
    SELECT value INTO v_key FROM public.internal_secrets WHERE key = 'internal_api_key';

    PERFORM net.http_post(
      url := 'https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/notify-new-assignment',
      body := jsonb_build_object(
        'assignmentId', NEW.id,
        'title', NEW.title,
        'county', NEW.county,
        'municipality', NEW.municipality,
        'city', NEW.city,
        'category', NEW.required_category::text
      ),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-internal-key', COALESCE(v_key, '')
      )
    );
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.notify_freelancers_new_assignment() FROM anon, authenticated, public;

-- 3) Assignments: freelancer updates need a WITH CHECK + immutable core fields
DROP POLICY IF EXISTS "Freelancers can update assigned assignments" ON public.assignments;
CREATE POLICY "Freelancers can update assigned assignments"
ON public.assignments
FOR UPDATE
USING (
  assigned_freelancer_id IN (
    SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
  )
)
WITH CHECK (
  assigned_freelancer_id IN (
    SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid()
  )
  AND status = ANY (ARRAY['accepted'::assignment_status, 'completed'::assignment_status])
);

CREATE OR REPLACE FUNCTION public.enforce_assignment_immutable_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  NEW.title := OLD.title;
  NEW.description := OLD.description;
  NEW.company_name := OLD.company_name;
  NEW.contact_person := OLD.contact_person;
  NEW.contact_email := OLD.contact_email;
  NEW.contact_phone := OLD.contact_phone;
  NEW.required_category := OLD.required_category;
  NEW.budget_range := OLD.budget_range;
  NEW.deadline := OLD.deadline;
  NEW.timeline := OLD.timeline;
  NEW.requester_type := OLD.requester_type;
  NEW.county := OLD.county;
  NEW.municipality := OLD.municipality;
  NEW.city := OLD.city;
  NEW.confirmation_token := OLD.confirmation_token;
  NEW.created_at := OLD.created_at;

  RETURN NEW;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.enforce_assignment_immutable_fields() FROM anon, authenticated, public;

DROP TRIGGER IF EXISTS trg_assignments_immutable_fields ON public.assignments;
CREATE TRIGGER trg_assignments_immutable_fields
BEFORE UPDATE ON public.assignments
FOR EACH ROW EXECUTE FUNCTION public.enforce_assignment_immutable_fields();

-- 4) Trial spots can only be claimed for a real, identified freelancer account
CREATE OR REPLACE FUNCTION public.claim_trial_spot_for_user(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  current_used int;
  current_limit int;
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

  SELECT (value->>'used')::int, (value->>'limit')::int
  INTO current_used, current_limit
  FROM platform_settings
  WHERE key = 'trial_usage'
  FOR UPDATE;

  IF current_used IS NULL OR current_used >= current_limit THEN
    RETURN false;
  END IF;

  UPDATE platform_settings
  SET value = jsonb_set(value, '{used}', to_jsonb(current_used + 1)),
      updated_at = now()
  WHERE key = 'trial_usage';

  RETURN true;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_trial_spot_for_user(uuid) FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.claim_trial_spot_for_user(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.claim_trial_spot()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN public.claim_trial_spot_for_user(auth.uid());
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_trial_spot() FROM anon;