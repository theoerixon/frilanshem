-- Enable pg_cron and pg_net for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Track which reminders have been sent to avoid duplicates
CREATE TABLE public.email_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  reminder_type TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, reminder_type)
);

ALTER TABLE public.email_reminders ENABLE ROW LEVEL SECURITY;

-- Only service role should access this table
CREATE POLICY "Service role only" ON public.email_reminders
  FOR ALL USING (false);
