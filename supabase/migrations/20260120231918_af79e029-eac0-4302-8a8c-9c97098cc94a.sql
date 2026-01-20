-- Drop the overly permissive policies and create more secure ones

-- Drop existing INSERT/UPDATE policies that use true
DROP POLICY IF EXISTS "System can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Anyone can insert messages with valid conversation" ON public.conversation_messages;
DROP POLICY IF EXISTS "Anyone can insert negotiations" ON public.price_negotiations;
DROP POLICY IF EXISTS "Anyone can update negotiations" ON public.price_negotiations;
DROP POLICY IF EXISTS "Anyone can insert agreements" ON public.binding_agreements;
DROP POLICY IF EXISTS "Anyone can update agreements" ON public.binding_agreements;

-- Create secure service role function for conversation operations
CREATE OR REPLACE FUNCTION public.create_conversation_for_assignment(
  p_assignment_id UUID,
  p_freelancer_id UUID,
  p_customer_email TEXT,
  p_customer_name TEXT
)
RETURNS TABLE(conversation_id UUID, unique_code TEXT) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code TEXT;
  v_id UUID;
BEGIN
  -- Generate unique code
  LOOP
    v_code := generate_conversation_code();
    EXIT WHEN NOT EXISTS (SELECT 1 FROM conversations WHERE conversations.unique_code = v_code);
  END LOOP;
  
  -- Create conversation
  INSERT INTO conversations (assignment_id, freelancer_id, customer_email, customer_name, unique_code)
  VALUES (p_assignment_id, p_freelancer_id, p_customer_email, p_customer_name, v_code)
  RETURNING id INTO v_id;
  
  RETURN QUERY SELECT v_id, v_code;
END;
$$;

-- Create function to get conversation by code (for customers without auth)
CREATE OR REPLACE FUNCTION public.get_conversation_by_code(p_code TEXT)
RETURNS TABLE(
  id UUID,
  assignment_id UUID,
  freelancer_id UUID,
  customer_email TEXT,
  customer_name TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  assignment_title TEXT,
  assignment_description TEXT,
  freelancer_name TEXT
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
    fp.full_name as freelancer_name
  FROM conversations c
  JOIN assignments a ON c.assignment_id = a.id
  JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
  WHERE c.unique_code = p_code;
END;
$$;

-- Create function to get messages by code (for customers)
CREATE OR REPLACE FUNCTION public.get_messages_by_code(p_code TEXT)
RETURNS TABLE(
  id UUID,
  sender_type TEXT,
  sender_name TEXT,
  content TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cm.id,
    cm.sender_type,
    cm.sender_name,
    cm.content,
    cm.created_at
  FROM conversation_messages cm
  JOIN conversations c ON cm.conversation_id = c.id
  WHERE c.unique_code = p_code
  ORDER BY cm.created_at ASC;
END;
$$;

-- Create function to add message by code (for customers)
CREATE OR REPLACE FUNCTION public.add_message_by_code(
  p_code TEXT,
  p_sender_type TEXT,
  p_sender_name TEXT,
  p_content TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conversation_id UUID;
  v_message_id UUID;
BEGIN
  -- Get conversation id
  SELECT c.id INTO v_conversation_id
  FROM conversations c
  WHERE c.unique_code = p_code AND c.status = 'active';
  
  IF v_conversation_id IS NULL THEN
    RAISE EXCEPTION 'Conversation not found or closed';
  END IF;
  
  -- Insert message
  INSERT INTO conversation_messages (conversation_id, sender_type, sender_name, content)
  VALUES (v_conversation_id, p_sender_type, p_sender_name, p_content)
  RETURNING id INTO v_message_id;
  
  RETURN v_message_id;
END;
$$;

-- Create function for price proposal
CREATE OR REPLACE FUNCTION public.create_price_proposal(
  p_code TEXT,
  p_proposed_by TEXT,
  p_amount DECIMAL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conversation_id UUID;
  v_negotiation_id UUID;
BEGIN
  -- Get conversation id
  SELECT c.id INTO v_conversation_id
  FROM conversations c
  WHERE c.unique_code = p_code AND c.status IN ('active', 'agreement_pending');
  
  IF v_conversation_id IS NULL THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
  
  -- Mark any existing pending proposals as countered
  UPDATE price_negotiations
  SET status = 'countered', responded_at = now()
  WHERE conversation_id = v_conversation_id AND status = 'pending';
  
  -- Create new proposal
  INSERT INTO price_negotiations (conversation_id, proposed_by, amount)
  VALUES (v_conversation_id, p_proposed_by, p_amount)
  RETURNING id INTO v_negotiation_id;
  
  -- Update conversation status
  UPDATE conversations SET status = 'agreement_pending' WHERE id = v_conversation_id;
  
  RETURN v_negotiation_id;
END;
$$;

-- Create function to accept proposal and create agreement
CREATE OR REPLACE FUNCTION public.accept_proposal(
  p_code TEXT,
  p_acceptor_type TEXT,
  p_signature TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conversation_id UUID;
  v_negotiation_id UUID;
  v_amount DECIMAL;
  v_agreement_id UUID;
  v_existing_agreement_id UUID;
BEGIN
  -- Get conversation and pending negotiation
  SELECT c.id, pn.id, pn.amount INTO v_conversation_id, v_negotiation_id, v_amount
  FROM conversations c
  JOIN price_negotiations pn ON pn.conversation_id = c.id
  WHERE c.unique_code = p_code AND pn.status = 'pending'
  ORDER BY pn.created_at DESC
  LIMIT 1;
  
  IF v_negotiation_id IS NULL THEN
    RAISE EXCEPTION 'No pending proposal found';
  END IF;
  
  -- Mark proposal as accepted
  UPDATE price_negotiations
  SET status = 'accepted', responded_at = now()
  WHERE id = v_negotiation_id;
  
  -- Check for existing agreement
  SELECT id INTO v_existing_agreement_id
  FROM binding_agreements
  WHERE conversation_id = v_conversation_id AND status IN ('pending_customer', 'pending_freelancer');
  
  IF v_existing_agreement_id IS NOT NULL THEN
    -- Update existing agreement
    IF p_acceptor_type = 'customer' THEN
      UPDATE binding_agreements
      SET customer_agreed_at = now(), customer_signature = p_signature,
          status = CASE WHEN freelancer_agreed_at IS NOT NULL THEN 'signed' ELSE 'pending_freelancer' END
      WHERE id = v_existing_agreement_id
      RETURNING id INTO v_agreement_id;
    ELSE
      UPDATE binding_agreements
      SET freelancer_agreed_at = now(), freelancer_signature = p_signature,
          status = CASE WHEN customer_agreed_at IS NOT NULL THEN 'signed' ELSE 'pending_customer' END
      WHERE id = v_existing_agreement_id
      RETURNING id INTO v_agreement_id;
    END IF;
  ELSE
    -- Create new agreement
    IF p_acceptor_type = 'customer' THEN
      INSERT INTO binding_agreements (conversation_id, final_amount, customer_agreed_at, customer_signature, status)
      VALUES (v_conversation_id, v_amount, now(), p_signature, 'pending_freelancer')
      RETURNING id INTO v_agreement_id;
    ELSE
      INSERT INTO binding_agreements (conversation_id, final_amount, freelancer_agreed_at, freelancer_signature, status)
      VALUES (v_conversation_id, v_amount, now(), p_signature, 'pending_customer')
      RETURNING id INTO v_agreement_id;
    END IF;
  END IF;
  
  -- Check if both parties have agreed
  IF EXISTS (
    SELECT 1 FROM binding_agreements 
    WHERE id = v_agreement_id AND customer_agreed_at IS NOT NULL AND freelancer_agreed_at IS NOT NULL
  ) THEN
    UPDATE conversations SET status = 'agreement_signed' WHERE id = v_conversation_id;
  END IF;
  
  RETURN v_agreement_id;
END;
$$;

-- Create function to get current negotiation status
CREATE OR REPLACE FUNCTION public.get_negotiation_status(p_code TEXT)
RETURNS TABLE(
  negotiation_id UUID,
  proposed_by TEXT,
  amount DECIMAL,
  status TEXT,
  created_at TIMESTAMPTZ,
  agreement_id UUID,
  agreement_status TEXT,
  customer_agreed BOOLEAN,
  freelancer_agreed BOOLEAN,
  final_amount DECIMAL
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pn.id as negotiation_id,
    pn.proposed_by,
    pn.amount,
    pn.status,
    pn.created_at,
    ba.id as agreement_id,
    ba.status as agreement_status,
    ba.customer_agreed_at IS NOT NULL as customer_agreed,
    ba.freelancer_agreed_at IS NOT NULL as freelancer_agreed,
    ba.final_amount
  FROM conversations c
  LEFT JOIN price_negotiations pn ON pn.conversation_id = c.id
  LEFT JOIN binding_agreements ba ON ba.conversation_id = c.id AND ba.status != 'cancelled'
  WHERE c.unique_code = p_code
  ORDER BY pn.created_at DESC
  LIMIT 1;
END;
$$;

-- Recreate policies with proper restrictions for authenticated freelancers only
CREATE POLICY "Freelancers can insert messages in own conversations"
  ON public.conversation_messages FOR INSERT
  WITH CHECK (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Freelancers can insert negotiations in own conversations"
  ON public.price_negotiations FOR INSERT
  WITH CHECK (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Freelancers can update negotiations in own conversations"
  ON public.price_negotiations FOR UPDATE
  USING (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Freelancers can insert agreements in own conversations"
  ON public.binding_agreements FOR INSERT
  WITH CHECK (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Freelancers can update agreements in own conversations"
  ON public.binding_agreements FOR UPDATE
  USING (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));