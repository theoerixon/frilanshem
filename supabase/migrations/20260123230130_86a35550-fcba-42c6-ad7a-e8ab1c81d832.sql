-- Create reviews table
CREATE TABLE public.freelancer_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(conversation_id) -- One review per conversation
);

-- Enable RLS
ALTER TABLE public.freelancer_reviews ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Freelancers can view own reviews"
ON public.freelancer_reviews FOR SELECT
USING (freelancer_id IN (
  SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
));

CREATE POLICY "Admins can view all reviews"
ON public.freelancer_reviews FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can view reviews"
ON public.freelancer_reviews FOR SELECT
USING (true);

-- Function to submit review by conversation code
CREATE OR REPLACE FUNCTION public.submit_review(
  p_code TEXT,
  p_rating INTEGER,
  p_review_text TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_conversation RECORD;
  v_review_id UUID;
BEGIN
  -- Get conversation
  SELECT c.id, c.freelancer_id, c.customer_name, c.customer_email, c.status
  INTO v_conversation
  FROM conversations c
  WHERE c.unique_code = p_code;
  
  IF v_conversation.id IS NULL THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
  
  -- Check if agreement is signed
  IF v_conversation.status != 'agreement_signed' THEN
    RAISE EXCEPTION 'Cannot review before agreement is signed';
  END IF;
  
  -- Check if review already exists
  IF EXISTS (SELECT 1 FROM freelancer_reviews WHERE conversation_id = v_conversation.id) THEN
    RAISE EXCEPTION 'Review already submitted';
  END IF;
  
  -- Insert review
  INSERT INTO freelancer_reviews (
    freelancer_id,
    conversation_id,
    customer_name,
    customer_email,
    rating,
    review_text
  ) VALUES (
    v_conversation.freelancer_id,
    v_conversation.id,
    v_conversation.customer_name,
    v_conversation.customer_email,
    p_rating,
    p_review_text
  )
  RETURNING id INTO v_review_id;
  
  RETURN v_review_id;
END;
$$;

-- Function to get review status by code
CREATE OR REPLACE FUNCTION public.get_review_by_code(p_code TEXT)
RETURNS TABLE (
  id UUID,
  rating INTEGER,
  review_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  SELECT r.id, r.rating, r.review_text, r.created_at
  FROM freelancer_reviews r
  JOIN conversations c ON r.conversation_id = c.id
  WHERE c.unique_code = p_code;
END;
$$;

-- Function to get freelancer average rating
CREATE OR REPLACE FUNCTION public.get_freelancer_rating(p_freelancer_id UUID)
RETURNS TABLE (
  average_rating NUMERIC,
  total_reviews INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    ROUND(AVG(rating)::numeric, 1) as average_rating,
    COUNT(*)::integer as total_reviews
  FROM freelancer_reviews
  WHERE freelancer_id = p_freelancer_id;
$$;