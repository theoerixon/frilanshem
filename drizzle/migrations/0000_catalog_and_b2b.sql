ALTER TABLE public.freelancer_requests ADD COLUMN IF NOT EXISTS org_number text, ADD COLUMN IF NOT EXISTS invoice_reference text, ADD COLUMN IF NOT EXISTS ip_transfer boolean NOT NULL DEFAULT false;
ALTER TABLE public.assignments ADD COLUMN IF NOT EXISTS org_number text, ADD COLUMN IF NOT EXISTS invoice_reference text, ADD COLUMN IF NOT EXISTS ip_transfer boolean NOT NULL DEFAULT false;

DROP FUNCTION IF EXISTS public.submit_freelancer_request(text,text,text,text,text,text,text,text,text,text,text,text,text);

CREATE OR REPLACE FUNCTION public.submit_freelancer_request(p_name text, p_email text, p_phone text, p_category text, p_title text, p_description text, p_budget text, p_timeline text, p_county text DEFAULT NULL, p_municipality text DEFAULT NULL, p_city text DEFAULT NULL, p_requester_type text DEFAULT NULL, p_contact_person text DEFAULT NULL, p_org_number text DEFAULT NULL, p_invoice_reference text DEFAULT NULL, p_ip_transfer boolean DEFAULT false)
 RETURNS TABLE(request_id uuid, assignment_id uuid)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_request_id uuid; v_assignment_id uuid; v_req_type text; v_contact_person text;
  v_org text; v_ref text; v_ip boolean;
BEGIN
  IF length(coalesce(p_name,'')) < 2 OR length(coalesce(p_email,'')) < 3
     OR length(coalesce(p_title,'')) < 3 OR length(coalesce(p_description,'')) < 10
     OR length(coalesce(p_category,'')) < 1 THEN
    RAISE EXCEPTION 'Invalid input';
  END IF;
  v_req_type := CASE WHEN p_requester_type IN ('privat','foretag') THEN p_requester_type ELSE NULL END;
  v_contact_person := NULLIF(trim(coalesce(p_contact_person, '')), '');
  IF v_req_type = 'foretag' THEN
    v_org := NULLIF(regexp_replace(coalesce(p_org_number,''), '[^0-9-]', '', 'g'), '');
    IF v_org IS NOT NULL AND length(regexp_replace(v_org,'-','','g')) <> 10 THEN RAISE EXCEPTION 'Invalid org number'; END IF;
    v_ref := left(NULLIF(trim(coalesce(p_invoice_reference,'')), ''), 100);
    v_ip := coalesce(p_ip_transfer, false);
  ELSE
    v_ip := false;
  END IF;

  INSERT INTO public.freelancer_requests (name, email, phone, personnummer, category, title, description,
    budget, timeline, county, municipality, city, requester_type, contact_person, org_number, invoice_reference, ip_transfer)
  VALUES (p_name, lower(p_email), p_phone, '0000000000', p_category, p_title, p_description,
    p_budget, p_timeline, p_county, p_municipality, p_city, v_req_type, v_contact_person, v_org, v_ref, v_ip)
  RETURNING id INTO v_request_id;

  INSERT INTO public.assignments (title, description, company_name, contact_email, contact_phone,
    required_category, budget_range, timeline, requester_type, status, county, municipality, city, contact_person, org_number, invoice_reference, ip_transfer)
  VALUES (p_title, p_description, p_name, lower(p_email), p_phone,
    p_category, p_budget, p_timeline, v_req_type, 'pending', p_county, p_municipality, p_city, v_contact_person, v_org, v_ref, v_ip)
  RETURNING id INTO v_assignment_id;

  RETURN QUERY SELECT v_request_id, v_assignment_id;
END;
$function$;
GRANT EXECUTE ON FUNCTION public.submit_freelancer_request(text,text,text,text,text,text,text,text,text,text,text,text,text,text,text,boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_freelancers()
RETURNS TABLE(id uuid, full_name text, bio text, avatar_url text, categories text[], rating numeric, review_count bigint, portfolio_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT p.id, p.full_name, left(p.bio, 400), p.avatar_url,
    ARRAY(SELECT c.category::text FROM freelancer_categories c WHERE c.freelancer_id = p.id AND c.is_verified ORDER BY c.category::text),
    (SELECT round(avg(r.rating)::numeric,1) FROM freelancer_reviews r WHERE r.freelancer_id = p.id),
    (SELECT count(*) FROM freelancer_reviews r WHERE r.freelancer_id = p.id),
    (SELECT count(*) FROM portfolio_items pi WHERE pi.freelancer_id = p.id)
  FROM freelancer_profiles p
  WHERE EXISTS (SELECT 1 FROM freelancer_categories c WHERE c.freelancer_id = p.id AND c.is_verified)
  ORDER BY p.created_at DESC
  LIMIT 500;
$$;
GRANT EXECUTE ON FUNCTION public.get_public_freelancers() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_freelancer_portfolio(p_freelancer_id uuid)
RETURNS TABLE(id uuid, title text, description text, image_url text, project_url text, category text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT pi.id, pi.title, pi.description, pi.image_url, pi.project_url, pi.category::text
  FROM portfolio_items pi
  WHERE pi.freelancer_id = p_freelancer_id
    AND EXISTS (SELECT 1 FROM freelancer_categories c WHERE c.freelancer_id = p_freelancer_id AND c.is_verified)
  ORDER BY pi.created_at DESC LIMIT 30;
$$;
GRANT EXECUTE ON FUNCTION public.get_public_freelancer_portfolio(uuid) TO anon, authenticated;