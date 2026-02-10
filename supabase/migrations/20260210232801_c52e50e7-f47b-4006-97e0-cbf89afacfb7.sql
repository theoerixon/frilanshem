-- Add 'pro' to the subscription_plan enum
ALTER TYPE public.subscription_plan ADD VALUE IF NOT EXISTS 'pro' AFTER 'bas';