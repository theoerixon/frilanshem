-- Create a new table to track customer request conversations (before freelancer is assigned)
CREATE TABLE IF NOT EXISTS public.customer_request_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.freelancer_requests(id) ON DELETE CASCADE,
  unique_code TEXT NOT NULL UNIQUE,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.customer_request_conversations ENABLE ROW LEVEL SECURITY;

-- RLS policies for customer_request_conversations
CREATE POLICY "Admins can view all request conversations"
ON public.customer_request_conversations
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update request conversations"
ON public.customer_request_conversations
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete request conversations"
ON public.customer_request_conversations
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can insert request conversations"
ON public.customer_request_conversations
FOR INSERT
WITH CHECK (true);

-- Create function to generate conversation code for a request
CREATE OR REPLACE FUNCTION public.create_request_conversation(
  p_request_id uuid,
  p_customer_email text,
  p_customer_name text
)
RETURNS TABLE(conversation_id uuid, unique_code text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_code TEXT;
  v_id UUID;
BEGIN
  -- Generate unique code
  LOOP
    v_code := generate_conversation_code();
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM customer_request_conversations WHERE customer_request_conversations.unique_code = v_code
      UNION
      SELECT 1 FROM conversations WHERE conversations.unique_code = v_code
    );
  END LOOP;
  
  -- Create conversation
  INSERT INTO customer_request_conversations (request_id, customer_email, customer_name, unique_code)
  VALUES (p_request_id, p_customer_email, p_customer_name, v_code)
  RETURNING id INTO v_id;
  
  RETURN QUERY SELECT v_id, v_code;
END;
$function$;

-- Create function to get request status by code
CREATE OR REPLACE FUNCTION public.get_request_by_code(p_code text)
RETURNS TABLE(
  id uuid,
  request_id uuid,
  customer_email text,
  customer_name text,
  status text,
  created_at timestamp with time zone,
  request_status text,
  request_title text,
  request_description text,
  request_category text,
  request_budget text,
  request_timeline text,
  assigned_freelancer_id uuid,
  assignment_id uuid,
  freelancer_name text,
  freelancer_avatar text,
  conversation_code text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    crc.id,
    crc.request_id,
    crc.customer_email,
    crc.customer_name,
    crc.status,
    crc.created_at,
    fr.status as request_status,
    fr.title as request_title,
    fr.description as request_description,
    fr.category as request_category,
    fr.budget as request_budget,
    fr.timeline as request_timeline,
    a.assigned_freelancer_id,
    a.id as assignment_id,
    fp.full_name as freelancer_name,
    fp.avatar_url as freelancer_avatar,
    c.unique_code as conversation_code
  FROM customer_request_conversations crc
  JOIN freelancer_requests fr ON crc.request_id = fr.id
  LEFT JOIN assignments a ON (
    a.contact_email = fr.email 
    AND a.title = fr.title 
    AND a.status IN ('accepted', 'pending', 'completed')
  )
  LEFT JOIN freelancer_profiles fp ON a.assigned_freelancer_id = fp.id
  LEFT JOIN conversations c ON a.id = c.assignment_id
  WHERE crc.unique_code = p_code;
END;
$function$;

-- Add trigger for updated_at
CREATE TRIGGER update_customer_request_conversations_updated_at
BEFORE UPDATE ON public.customer_request_conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();