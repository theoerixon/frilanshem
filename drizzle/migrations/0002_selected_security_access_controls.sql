ALTER TABLE public.freelancer_requests ADD COLUMN IF NOT EXISTS confirmation_receipt_hash text;
CREATE TABLE public.customer_email_verifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL, otp_hash text NOT NULL,
 expires_at timestamptz NOT NULL, verified_at timestamptz, session_hash text UNIQUE, session_expires_at timestamptz
);
GRANT ALL ON public.customer_email_verifications TO service_role;
ALTER TABLE public.customer_email_verifications ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.consume_customer_email_verification(p_id uuid,p_email text,p_otp_hash text,p_session_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid;
BEGIN
 UPDATE public.customer_email_verifications SET verified_at=now(), session_hash=p_session_hash, session_expires_at=now()+interval '1 hour'
 WHERE id=p_id AND email=p_email AND otp_hash=p_otp_hash AND verified_at IS NULL AND expires_at>now() RETURNING id INTO v_id;
 RETURN v_id IS NOT NULL;
END; $$;
REVOKE ALL ON FUNCTION public.consume_customer_email_verification(uuid,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consume_customer_email_verification(uuid,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.submit_secure_freelancer_request(
 p_name text,p_email text,p_phone text,p_category text,p_title text,p_description text,p_budget text,p_timeline text,
 p_confirmation_receipt_hash text,p_county text DEFAULT NULL,p_municipality text DEFAULT NULL,p_city text DEFAULT NULL,
 p_requester_type text DEFAULT NULL,p_contact_person text DEFAULT NULL,p_org_number text DEFAULT NULL,p_invoice_reference text DEFAULT NULL,p_ip_transfer boolean DEFAULT false)
RETURNS TABLE(request_id uuid,assignment_id uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_request uuid; v_assignment uuid;
BEGIN
 IF p_confirmation_receipt_hash IS NULL OR p_confirmation_receipt_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid receipt'; END IF;
 SELECT r.request_id,r.assignment_id INTO v_request,v_assignment FROM public.submit_freelancer_request(p_name,p_email,p_phone,p_category,p_title,p_description,p_budget,p_timeline,p_county,p_municipality,p_city,p_requester_type,p_contact_person,p_org_number,p_invoice_reference,p_ip_transfer) r;
 UPDATE public.freelancer_requests SET confirmation_receipt_hash=p_confirmation_receipt_hash WHERE id=v_request;
 RETURN QUERY SELECT v_request,v_assignment;
END; $$;
REVOKE ALL ON FUNCTION public.submit_secure_freelancer_request(text,text,text,text,text,text,text,text,text,text,text,text,text,text,text,text,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_secure_freelancer_request(text,text,text,text,text,text,text,text,text,text,text,text,text,text,text,text,boolean) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.create_request_conversation(p_request_id uuid,p_customer_email text,p_customer_name text)
RETURNS TABLE(conversation_id uuid,unique_code text) LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE v_id uuid; v_code text; v_email text; v_name text;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
 SELECT r.email,r.name INTO v_email,v_name FROM public.freelancer_requests r WHERE r.id=p_request_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Request not found'; END IF;
 SELECT c.id,c.unique_code INTO v_id,v_code FROM public.customer_request_conversations c WHERE c.request_id=p_request_id LIMIT 1;
 IF v_id IS NOT NULL THEN RETURN QUERY SELECT v_id,v_code; RETURN; END IF;
 LOOP
  v_code:=public.generate_conversation_code();
  EXIT WHEN NOT EXISTS(SELECT 1 FROM public.customer_request_conversations c WHERE c.unique_code=v_code UNION SELECT 1 FROM public.conversations c WHERE c.unique_code=v_code);
 END LOOP;
 INSERT INTO public.customer_request_conversations(request_id,customer_email,customer_name,unique_code) VALUES(p_request_id,v_email,v_name,v_code) RETURNING id INTO v_id;
 RETURN QUERY SELECT v_id,v_code;
END; $$;
DO $$ DECLARE f record; BEGIN
 FOR f IN SELECT p.oid::regprocedure AS signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname IN ('create_request_conversation','create_conversation_for_assignment','accept_proposal','customer_approve_freelancer','customer_decline_freelancer') LOOP
 EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC,anon,authenticated',f.signature);
 EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',f.signature);
 END LOOP;
END; $$;
DROP POLICY IF EXISTS "Authenticated users can view platform settings" ON public.platform_settings;
DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contact_submissions;
DROP POLICY IF EXISTS "Anyone can submit a request" ON public.freelancer_requests;
REVOKE INSERT ON public.contact_submissions,public.freelancer_requests FROM anon,authenticated;
GRANT ALL ON public.contact_submissions,public.freelancer_requests TO service_role;
DROP POLICY IF EXISTS "Anyone can view chat attachments" ON storage.objects;
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Owners read profile images" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='avatars' AND (storage.foldername(name))[1]=auth.uid()::text);
CREATE POLICY "Conversation members read attachments" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='chat-attachments' AND EXISTS(SELECT 1 FROM public.conversations c JOIN public.freelancer_profiles fp ON fp.id=c.freelancer_id WHERE fp.user_id=auth.uid() AND c.id::text=(storage.foldername(name))[1]));