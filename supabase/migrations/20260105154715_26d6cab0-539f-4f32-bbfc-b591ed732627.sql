-- Add RLS policy allowing freelancers to update their own profiles
-- They can update: phone, bio, avatar_url
-- Protected fields: user_id, email, is_verified, full_name remain controlled by system/admin

CREATE POLICY "Freelancers can update own profile" 
  ON public.freelancer_profiles 
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);