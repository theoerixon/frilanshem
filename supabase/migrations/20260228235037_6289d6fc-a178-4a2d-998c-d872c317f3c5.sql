
-- Add expiration tracking columns to assignments
ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS expires_at timestamp with time zone DEFAULT (now() + interval '7 days'),
  ADD COLUMN IF NOT EXISTS confirmation_sent_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS confirmed_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS confirmation_token text;

-- Update existing pending assignments to have expires_at set
UPDATE public.assignments 
SET expires_at = created_at + interval '7 days'
WHERE expires_at IS NULL AND status = 'pending';

-- Add expired status to assignment_status enum
ALTER TYPE public.assignment_status ADD VALUE IF NOT EXISTS 'expired';
