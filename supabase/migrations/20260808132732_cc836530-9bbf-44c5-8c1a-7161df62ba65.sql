ALTER TABLE public.freelancer_notification_preferences
  ALTER COLUMN category TYPE text USING category::text;