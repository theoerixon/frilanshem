
-- 1) Restrict customer_email on freelancer_reviews to admins/service role only
REVOKE SELECT (customer_email) ON public.freelancer_reviews FROM anon, authenticated;

-- 2) Restrict personnummer / phone / email on freelancer_requests from anon/authenticated
--    (only admins read via service-role/RLS; INSERT remains public)
REVOKE SELECT (personnummer, phone, email) ON public.freelancer_requests FROM anon, authenticated;

-- 3) Restrict confirmation_token on assignments
REVOKE SELECT (confirmation_token) ON public.assignments FROM anon, authenticated;

-- 4) Tighten chat-attachments storage delete policy to check ownership
DROP POLICY IF EXISTS "Users can delete own chat attachments" ON storage.objects;
CREATE POLICY "Users can delete own chat attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'chat-attachments' AND owner = auth.uid());

-- 5) Fix mutable search_path on email queue helper functions
CREATE OR REPLACE FUNCTION public.read_email_batch(queue_name text, batch_size integer, vt integer)
 RETURNS TABLE(msg_id bigint, read_ct integer, message jsonb)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pgmq, extensions
AS $function$
BEGIN
  RETURN QUERY SELECT r.msg_id, r.read_ct, r.message FROM pgmq.read(queue_name, vt, batch_size) r;
EXCEPTION WHEN undefined_table THEN
  PERFORM pgmq.create(queue_name);
  RETURN;
END;
$function$;

CREATE OR REPLACE FUNCTION public.delete_email(queue_name text, message_id bigint)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pgmq, extensions
AS $function$
BEGIN
  RETURN pgmq.delete(queue_name, message_id);
EXCEPTION WHEN undefined_table THEN
  RETURN FALSE;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enqueue_email(queue_name text, payload jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pgmq, extensions
AS $function$
BEGIN
  RETURN pgmq.send(queue_name, payload);
EXCEPTION WHEN undefined_table THEN
  PERFORM pgmq.create(queue_name);
  RETURN pgmq.send(queue_name, payload);
END;
$function$;

CREATE OR REPLACE FUNCTION public.move_to_dlq(source_queue text, dlq_name text, message_id bigint, payload jsonb)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public, pgmq, extensions
AS $function$
DECLARE new_id BIGINT;
BEGIN
  SELECT pgmq.send(dlq_name, payload) INTO new_id;
  PERFORM pgmq.delete(source_queue, message_id);
  RETURN new_id;
EXCEPTION WHEN undefined_table THEN
  BEGIN
    PERFORM pgmq.create(dlq_name);
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  SELECT pgmq.send(dlq_name, payload) INTO new_id;
  BEGIN
    PERFORM pgmq.delete(source_queue, message_id);
  EXCEPTION WHEN undefined_table THEN
    NULL;
  END;
  RETURN new_id;
END;
$function$;

-- 6) Revoke EXECUTE on internal-only SECURITY DEFINER helpers from anon/authenticated
REVOKE EXECUTE ON FUNCTION public.calculate_platform_fee(integer) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.increment_assignment_usage(uuid) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.create_payment_for_agreement(uuid, text) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.auto_verify_category() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.notify_freelancers_new_assignment() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_premium_subscription(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_verified_for_category(uuid, freelancer_category) FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_view_full_assignment(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_view_assignment_contact(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.can_accept_assignment(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_incomplete_assignment(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.respond_to_review(uuid, uuid, text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.claim_trial_spot() FROM anon;
