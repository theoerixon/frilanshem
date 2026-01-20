-- Create conversations table with unique codes
CREATE TABLE public.conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  unique_code TEXT NOT NULL UNIQUE,
  freelancer_id UUID NOT NULL REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'agreement_pending', 'agreement_signed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create conversation messages table
CREATE TABLE public.conversation_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'freelancer')),
  sender_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create price negotiations table
CREATE TABLE public.price_negotiations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  proposed_by TEXT NOT NULL CHECK (proposed_by IN ('customer', 'freelancer')),
  amount DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'countered')),
  response_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  responded_at TIMESTAMP WITH TIME ZONE
);

-- Create binding agreements table
CREATE TABLE public.binding_agreements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  final_amount DECIMAL(10, 2) NOT NULL,
  customer_agreed_at TIMESTAMP WITH TIME ZONE,
  freelancer_agreed_at TIMESTAMP WITH TIME ZONE,
  customer_signature TEXT,
  freelancer_signature TEXT,
  status TEXT NOT NULL DEFAULT 'pending_customer' CHECK (status IN ('pending_customer', 'pending_freelancer', 'signed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_negotiations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.binding_agreements ENABLE ROW LEVEL SECURITY;

-- RLS for conversations
CREATE POLICY "Freelancers can view own conversations"
  ON public.conversations FOR SELECT
  USING (freelancer_id IN (
    SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
  ));

CREATE POLICY "Admins can view all conversations"
  ON public.conversations FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "System can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Freelancers can update own conversations"
  ON public.conversations FOR UPDATE
  USING (freelancer_id IN (
    SELECT id FROM freelancer_profiles WHERE user_id = auth.uid()
  ));

-- RLS for conversation messages
CREATE POLICY "Freelancers can view messages in own conversations"
  ON public.conversation_messages FOR SELECT
  USING (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Anyone can insert messages with valid conversation"
  ON public.conversation_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all messages"
  ON public.conversation_messages FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS for price negotiations
CREATE POLICY "Freelancers can view negotiations in own conversations"
  ON public.price_negotiations FOR SELECT
  USING (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Anyone can insert negotiations"
  ON public.price_negotiations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update negotiations"
  ON public.price_negotiations FOR UPDATE
  USING (true);

CREATE POLICY "Admins can view all negotiations"
  ON public.price_negotiations FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS for binding agreements
CREATE POLICY "Freelancers can view own agreements"
  ON public.binding_agreements FOR SELECT
  USING (conversation_id IN (
    SELECT c.id FROM conversations c
    JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
  ));

CREATE POLICY "Anyone can insert agreements"
  ON public.binding_agreements FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update agreements"
  ON public.binding_agreements FOR UPDATE
  USING (true);

CREATE POLICY "Admins can view all agreements"
  ON public.binding_agreements FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create function to generate unique conversation code
CREATE OR REPLACE FUNCTION generate_conversation_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.price_negotiations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.binding_agreements;

-- Add updated_at trigger for conversations
CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();