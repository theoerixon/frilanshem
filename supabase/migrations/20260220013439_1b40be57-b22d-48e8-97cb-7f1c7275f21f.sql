-- Add unsubscribe tracking to freelancer_profiles
ALTER TABLE public.freelancer_profiles
ADD COLUMN unsubscribed_from_reminders BOOLEAN NOT NULL DEFAULT false;
