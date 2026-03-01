
-- Enable pg_net extension for HTTP calls from triggers
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create function that calls the notify-new-assignment edge function
CREATE OR REPLACE FUNCTION public.notify_freelancers_new_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  supabase_url TEXT;
  service_key TEXT;
BEGIN
  -- Only trigger on new pending assignments
  IF NEW.status = 'pending' THEN
    supabase_url := current_setting('app.settings.supabase_url', true);
    service_key := current_setting('app.settings.service_role_key', true);
    
    -- Use pg_net to call the edge function asynchronously
    PERFORM extensions.http_post(
      url := 'https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/notify-new-assignment',
      body := json_build_object(
        'assignmentId', NEW.id,
        'title', NEW.title,
        'county', NEW.county,
        'municipality', NEW.municipality,
        'city', NEW.city,
        'category', NEW.required_category::text
      )::text,
      headers := json_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('supabase.service_role_key', true)
      )::jsonb
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger on assignments table
DROP TRIGGER IF EXISTS trigger_notify_new_assignment ON public.assignments;
CREATE TRIGGER trigger_notify_new_assignment
  AFTER INSERT ON public.assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_freelancers_new_assignment();
