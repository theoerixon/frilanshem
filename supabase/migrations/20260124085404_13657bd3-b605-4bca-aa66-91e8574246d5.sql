-- Fix SECURITY DEFINER view warning by recreating view with SECURITY INVOKER

-- Drop and recreate the freelancer_reviews_public view with SECURITY INVOKER
DROP VIEW IF EXISTS public.freelancer_reviews_public;

CREATE VIEW public.freelancer_reviews_public
WITH (security_invoker = true)
AS
SELECT 
  id,
  freelancer_id,
  conversation_id,
  -- Show only first name + last initial for privacy
  CASE 
    WHEN position(' ' in customer_name) > 0 
    THEN split_part(customer_name, ' ', 1) || ' ' || left(split_part(customer_name, ' ', 2), 1) || '.'
    ELSE customer_name
  END as customer_name,
  -- Explicitly exclude customer_email from public view
  rating,
  review_text,
  created_at,
  freelancer_response,
  freelancer_responded_at
FROM public.freelancer_reviews;

-- Grant access to the view for public access (since reviews should be publicly viewable for social proof)
GRANT SELECT ON public.freelancer_reviews_public TO anon, authenticated;

-- Since reviews table now requires authentication for direct access,
-- we need to allow public SELECT on the view for anonymous users to see reviews
-- The view already excludes sensitive data (customer_email) so this is safe