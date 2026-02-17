
-- Tighten customer_request_conversations: only SECURITY DEFINER functions can insert
DROP POLICY "System can insert request conversations" ON public.customer_request_conversations;
CREATE POLICY "Only backend functions can insert request conversations"
  ON public.customer_request_conversations
  FOR INSERT
  WITH CHECK (false);

-- Tighten freelancer_profiles: only SECURITY DEFINER trigger can insert
DROP POLICY "System can insert profiles" ON public.freelancer_profiles;
CREATE POLICY "Only backend functions can insert profiles"
  ON public.freelancer_profiles
  FOR INSERT
  WITH CHECK (false);
