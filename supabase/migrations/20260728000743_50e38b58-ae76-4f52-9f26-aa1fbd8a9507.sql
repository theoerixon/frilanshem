ALTER TABLE public.freelancer_requests ADD COLUMN IF NOT EXISTS contact_person text;
ALTER TABLE public.assignments ADD COLUMN IF NOT EXISTS contact_person text;

CREATE OR REPLACE FUNCTION public.submit_freelancer_request(
  p_name text,
  p_email text,
  p_phone text,
  p_category text,
  p_title text,
  p_description text,
  p_budget text,
  p_timeline text,
  p_county text DEFAULT NULL::text,
  p_municipality text DEFAULT NULL::text,
  p_city text DEFAULT NULL::text,
  p_requester_type text DEFAULT NULL::text,
  p_contact_person text DEFAULT NULL::text
)
 RETURNS TABLE(request_id uuid, assignment_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_request_id uuid;
  v_assignment_id uuid;
  v_req_type text;
  v_contact_person text;
BEGIN
  IF length(coalesce(p_name,'')) < 2 OR length(coalesce(p_email,'')) < 3
     OR length(coalesce(p_title,'')) < 3 OR length(coalesce(p_description,'')) < 10
     OR length(coalesce(p_category,'')) < 1 THEN
    RAISE EXCEPTION 'Invalid input';
  END IF;

  v_req_type := CASE WHEN p_requester_type IN ('privat','foretag') THEN p_requester_type ELSE NULL END;
  v_contact_person := NULLIF(trim(coalesce(p_contact_person, '')), '');

  INSERT INTO public.freelancer_requests (
    name, email, phone, personnummer, category, title, description,
    budget, timeline, county, municipality, city, requester_type, contact_person
  ) VALUES (
    p_name, lower(p_email), p_phone, '0000000000', p_category, p_title, p_description,
    p_budget, p_timeline, p_county, p_municipality, p_city, v_req_type, v_contact_person
  )
  RETURNING id INTO v_request_id;

  INSERT INTO public.assignments (
    title, description, company_name, contact_email, contact_phone,
    required_category, budget_range, timeline, requester_type, status, county, municipality, city, contact_person
  ) VALUES (
    p_title, p_description, p_name, lower(p_email), p_phone,
    p_category, p_budget, p_timeline, v_req_type, 'pending', p_county, p_municipality, p_city, v_contact_person
  )
  RETURNING id INTO v_assignment_id;

  RETURN QUERY SELECT v_request_id, v_assignment_id;
END;
$function$;