-- Add freelancer response columns to reviews table
ALTER TABLE public.freelancer_reviews 
ADD COLUMN freelancer_response TEXT,
ADD COLUMN freelancer_responded_at TIMESTAMP WITH TIME ZONE;

-- Create function for freelancers to respond to reviews
CREATE OR REPLACE FUNCTION public.respond_to_review(
  p_review_id UUID,
  p_freelancer_id UUID,
  p_response TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_review freelancer_reviews%ROWTYPE;
BEGIN
  -- Check if the review exists and belongs to the freelancer
  SELECT * INTO v_review
  FROM freelancer_reviews
  WHERE id = p_review_id AND freelancer_id = p_freelancer_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Review not found or access denied');
  END IF;
  
  -- Check if already responded
  IF v_review.freelancer_response IS NOT NULL THEN
    RETURN json_build_object('success', false, 'error', 'Already responded to this review');
  END IF;
  
  -- Update the review with the response
  UPDATE freelancer_reviews
  SET 
    freelancer_response = p_response,
    freelancer_responded_at = NOW()
  WHERE id = p_review_id;
  
  RETURN json_build_object('success', true);
END;
$$;