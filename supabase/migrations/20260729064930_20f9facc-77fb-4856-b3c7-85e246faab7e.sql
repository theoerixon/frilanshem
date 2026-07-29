UPDATE public.assignments a
SET timeline = r.timeline
FROM public.freelancer_requests r
WHERE a.timeline IS NULL
  AND r.timeline IS NOT NULL
  AND lower(r.email) = lower(a.contact_email)
  AND r.title = a.title;

DROP FUNCTION IF EXISTS public.submit_freelancer_request(text,text,text,text,text,text,text,text,text,text,text);
DROP FUNCTION IF EXISTS public.submit_freelancer_request(text,text,text,text,text,text,text,text,text,text,text,text);