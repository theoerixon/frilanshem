
CREATE OR REPLACE FUNCTION public.notify_freelancers_new_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'pending' THEN
    PERFORM net.http_post(
      url := 'https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/notify-new-assignment',
      body := jsonb_build_object(
        'assignmentId', NEW.id,
        'title', NEW.title,
        'county', NEW.county,
        'municipality', NEW.municipality,
        'city', NEW.city,
        'category', NEW.required_category::text
      ),
      headers := jsonb_build_object(
        'Content-Type', 'application/json'
      )
    );
  END IF;
  RETURN NEW;
END;
$function$;
