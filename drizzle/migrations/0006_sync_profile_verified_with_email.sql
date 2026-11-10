CREATE OR REPLACE FUNCTION public.sync_profile_email_verified()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND (OLD.email_confirmed_at IS NULL) THEN
    UPDATE public.freelancer_profiles SET is_verified = true WHERE user_id = NEW.id;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS on_auth_user_email_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_email_confirmed AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.sync_profile_email_verified();

UPDATE public.freelancer_profiles fp SET is_verified = true
FROM auth.users u WHERE u.id = fp.user_id AND u.email_confirmed_at IS NOT NULL AND fp.is_verified IS DISTINCT FROM true;