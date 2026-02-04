-- Add location columns to assignments table
ALTER TABLE public.assignments 
ADD COLUMN county TEXT,
ADD COLUMN municipality TEXT,
ADD COLUMN city TEXT;

-- Add location columns to freelancer_requests table
ALTER TABLE public.freelancer_requests
ADD COLUMN county TEXT,
ADD COLUMN municipality TEXT,
ADD COLUMN city TEXT;

-- Update the assignments_public view to include the new columns
DROP VIEW IF EXISTS public.assignments_public;
CREATE VIEW public.assignments_public WITH (security_invoker = true) AS
SELECT 
  id,
  title,
  description,
  company_name,
  CASE 
    WHEN can_view_full_assignment(id) THEN contact_email
    ELSE NULL
  END as contact_email,
  CASE 
    WHEN can_view_full_assignment(id) THEN contact_phone
    ELSE NULL
  END as contact_phone,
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
  city
FROM public.assignments;