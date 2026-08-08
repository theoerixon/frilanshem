ALTER TABLE public.freelancer_profiles
  ADD COLUMN IF NOT EXISTS cv_url TEXT,
  ADD COLUMN IF NOT EXISTS cv_file_name TEXT;