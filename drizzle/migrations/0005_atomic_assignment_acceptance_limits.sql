CREATE OR REPLACE FUNCTION public.enforce_assignment_acceptance_limits()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_subscription public.freelancer_subscriptions%ROWTYPE; v_count integer; v_limit integer;
BEGIN
 IF NEW.status <> 'accepted' OR OLD.status = 'accepted' THEN RETURN NEW; END IF;
 IF OLD.status <> 'pending' OR NEW.assigned_freelancer_id IS NULL THEN RAISE EXCEPTION 'Assignment cannot be accepted from this state'; END IF;
 PERFORM 1 FROM public.freelancer_profiles WHERE id = NEW.assigned_freelancer_id FOR UPDATE;
 SELECT * INTO v_subscription FROM public.freelancer_subscriptions WHERE freelancer_id = NEW.assigned_freelancer_id;
 IF v_subscription.status IS DISTINCT FROM 'active' OR v_subscription.current_period_end IS NULL OR v_subscription.current_period_end <= now() THEN RAISE EXCEPTION 'An active subscription is required'; END IF;
 IF public.has_incomplete_assignment(NEW.assigned_freelancer_id) THEN RAISE EXCEPTION 'Complete your current assignment first'; END IF;
 v_limit := CASE v_subscription.plan WHEN 'bas' THEN 3 WHEN 'pro' THEN 5 WHEN 'premium' THEN -1 ELSE 0 END;
 SELECT accepted_count INTO v_count FROM public.monthly_assignment_usage WHERE freelancer_id = NEW.assigned_freelancer_id AND month_year = to_char(now(), 'YYYY-MM');
 IF v_limit <> -1 AND coalesce(v_count, 0) >= v_limit THEN RAISE EXCEPTION 'Monthly assignment limit reached'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.enforce_assignment_acceptance_limits() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_assignment_acceptance_limits() TO service_role;
CREATE TRIGGER enforce_acceptance_limits BEFORE UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION public.enforce_assignment_acceptance_limits();
CREATE OR REPLACE FUNCTION public.record_assignment_acceptance_usage()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF OLD.status = 'pending' AND NEW.status = 'accepted' THEN
 INSERT INTO public.monthly_assignment_usage(freelancer_id, month_year, accepted_count) VALUES (NEW.assigned_freelancer_id, to_char(now(), 'YYYY-MM'), 1)
 ON CONFLICT (freelancer_id, month_year) DO UPDATE SET accepted_count = monthly_assignment_usage.accepted_count + 1, updated_at = now();
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_assignment_acceptance_usage() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_assignment_acceptance_usage() TO service_role;
CREATE TRIGGER record_acceptance_usage AFTER UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION public.record_assignment_acceptance_usage();
REVOKE EXECUTE ON FUNCTION public.increment_assignment_usage(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.can_accept_assignment(p_freelancer_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM public.freelancer_subscriptions s LEFT JOIN public.monthly_assignment_usage u ON u.freelancer_id = s.freelancer_id AND u.month_year = to_char(now(), 'YYYY-MM')
 WHERE s.freelancer_id = p_freelancer_id AND s.status = 'active' AND s.current_period_end > now()
 AND (s.plan = 'premium' OR coalesce(u.accepted_count, 0) < CASE s.plan WHEN 'pro' THEN 5 ELSE 3 END));
$$;
REVOKE EXECUTE ON FUNCTION public.can_accept_assignment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_accept_assignment(uuid) TO authenticated, service_role;