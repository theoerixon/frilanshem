-- Drop and recreate get_conversation_by_code to include freelancer avatar
DROP FUNCTION IF EXISTS public.get_conversation_by_code(text);

CREATE FUNCTION public.get_conversation_by_code(p_code text)
 RETURNS TABLE(id uuid, assignment_id uuid, freelancer_id uuid, customer_email text, customer_name text, status text, created_at timestamp with time zone, assignment_title text, assignment_description text, freelancer_name text, freelancer_avatar text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    fp.avatar_url as freelancer_avatar
  FROM conversations c
  JOIN assignments a ON c.assignment_id = a.id
  JOIN freelancer_profiles fp ON c.freelancer_id = fp.id
  WHERE c.unique_code = p_code;
END;
$function$;