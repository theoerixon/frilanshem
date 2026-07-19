
CREATE OR REPLACE FUNCTION public.submit_freelancer_request(
  p_name text,
  p_email text,
  p_phone text,
  p_category text,
  p_title text,
  p_description text,
  p_budget text,
  p_timeline text,
  p_county text DEFAULT NULL,
  p_municipality text DEFAULT NULL,
  p_city text DEFAULT NULL
)
RETURNS TABLE (request_id uuid, assignment_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request_id uuid;
  v_assignment_id uuid;
BEGIN
  IF length(coalesce(p_name,'')) < 2 OR length(coalesce(p_email,'')) < 3
     OR length(coalesce(p_title,'')) < 3 OR length(coalesce(p_description,'')) < 10
     OR length(coalesce(p_category,'')) < 1 THEN
    RAISE EXCEPTION 'Invalid input';
  END IF;

  INSERT INTO public.freelancer_requests (
    name, email, phone, personnummer, category, title, description,
    budget, timeline, county, municipality, city
  ) VALUES (
    p_name, lower(p_email), p_phone, '0000000000', p_category, p_title, p_description,
    p_budget, p_timeline, p_county, p_municipality, p_city
  )
  RETURNING id INTO v_request_id;

  INSERT INTO public.assignments (
    title, description, company_name, contact_email, contact_phone,
    required_category, budget_range, status, county, municipality, city
  ) VALUES (
    p_title, p_description, p_name, lower(p_email), p_phone,
    p_category, p_budget, 'pending', p_county, p_municipality, p_city
  )
  RETURNING id INTO v_assignment_id;

  RETURN QUERY SELECT v_request_id, v_assignment_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_freelancer_request(text,text,text,text,text,text,text,text,text,text,text) TO anon, authenticated;
