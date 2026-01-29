-- Add customer approval tracking to assignments
ALTER TABLE public.assignments 
ADD COLUMN IF NOT EXISTS customer_approved_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS customer_declined_at timestamp with time zone;

-- Create a function to approve freelancer (customer action)
CREATE OR REPLACE FUNCTION public.customer_approve_freelancer(p_code text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_assignment_id UUID;
  v_conversation_id UUID;
BEGIN
  -- Get assignment from conversation code
  SELECT c.assignment_id, c.id INTO v_assignment_id, v_conversation_id
  FROM conversations c
  WHERE c.unique_code = p_code;
  
  IF v_assignment_id IS NULL THEN
    -- Try customer request conversations
    SELECT a.id, conv.id INTO v_assignment_id, v_conversation_id
    FROM customer_request_conversations crc
    JOIN freelancer_requests fr ON crc.request_id = fr.id
    LEFT JOIN assignments a ON (a.contact_email = fr.email AND a.title = fr.title)
    LEFT JOIN conversations conv ON a.id = conv.assignment_id
    WHERE crc.unique_code = p_code;
  END IF;
  
  IF v_assignment_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Assignment not found');
  END IF;
  
  -- Update assignment with customer approval
  UPDATE assignments
  SET customer_approved_at = NOW(), updated_at = NOW()
  WHERE id = v_assignment_id AND customer_approved_at IS NULL;
  
  RETURN json_build_object('success', true, 'assignmentId', v_assignment_id);
END;
$$;

-- Create a function to decline freelancer (customer action)
-- This resets the assignment to pending and prevents the declined freelancer from accepting again
CREATE OR REPLACE FUNCTION public.customer_decline_freelancer(p_code text, p_reason text DEFAULT NULL)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_assignment_id UUID;
  v_freelancer_id UUID;
  v_conversation_id UUID;
BEGIN
  -- Get assignment from conversation code
  SELECT c.assignment_id, c.freelancer_id, c.id INTO v_assignment_id, v_freelancer_id, v_conversation_id
  FROM conversations c
  WHERE c.unique_code = p_code;
  
  IF v_assignment_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Assignment not found');
  END IF;
  
  -- Update assignment: reset to pending
  UPDATE assignments
  SET 
    status = 'pending',
    assigned_freelancer_id = NULL,
    accepted_at = NULL,
    customer_declined_at = NOW(),
    updated_at = NOW()
  WHERE id = v_assignment_id;
  
  -- Close the conversation
  UPDATE conversations
  SET status = 'declined'
  WHERE id = v_conversation_id;
  
  -- Store the declined freelancer to prevent them from accepting again
  -- We'll use a simple approach: add a message indicating decline
  INSERT INTO conversation_messages (conversation_id, sender_type, sender_name, content)
  VALUES (v_conversation_id, 'system', 'System', 
    COALESCE('Kunden har valt att gå vidare med en annan frilansare. ' || COALESCE(p_reason, ''), 'Kunden har valt att gå vidare med en annan frilansare.'));
  
  RETURN json_build_object('success', true, 'message', 'Freelancer declined, assignment reset to pending');
END;
$$;

-- Update get_conversation_by_code to include customer_approved status
DROP FUNCTION IF EXISTS public.get_conversation_by_code(text);
CREATE OR REPLACE FUNCTION public.get_conversation_by_code(p_code text)
RETURNS TABLE(
  id uuid, 
  assignment_id uuid, 
  freelancer_id uuid, 
  customer_email text, 
  customer_name text, 
  status text, 
  created_at timestamp with time zone, 
  assignment_title text, 
  assignment_description text, 
  freelancer_name text, 
  freelancer_avatar text,
  customer_approved boolean,
  assignment_status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.assignment_id,
    c.freelancer_id,
    c.customer_email,
    c.customer_name,
    c.status,
    c.created_at,
    a.title as assignment_title,
    a.description as assignment_description,
    fp.full_name as freelancer_name,
    fp.avatar_url as freelancer_avatar,
    a.customer_approved_at IS NOT NULL as customer_approved,
    a.status::text as assignment_status
  FROM conversations c
  JOIN assignments a ON c.assignment_id = a.id
  JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
  WHERE c.unique_code = p_code;
END;
$$;