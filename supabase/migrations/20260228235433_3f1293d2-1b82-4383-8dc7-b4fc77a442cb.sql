
-- Recreate the assignments_public view to include expires_at
CREATE OR REPLACE VIEW public.assignments_public AS
SELECT 
  id,
  title,
  description,
  company_name,
  NULL::text AS contact_email,
  NULL::text AS contact_phone,
  required_category,
  budget_range,
  deadline,
  status,
  assigned_freelancer_id,
  created_at,
  updated_at,
  accepted_at,
  declined_at,
  county,
  municipality,
  city,
  expires_at
FROM public.assignments;
