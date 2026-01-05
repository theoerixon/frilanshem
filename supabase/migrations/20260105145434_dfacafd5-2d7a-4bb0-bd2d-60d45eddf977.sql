-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'freelancer');

-- Create freelancer category enum
CREATE TYPE public.freelancer_category AS ENUM (
  'grafisk_designer',
  'webbutvecklare', 
  'filmproducent',
  'projektledare',
  'marknadsforare',
  'copywriter'
);

-- Create assignment status enum
CREATE TYPE public.assignment_status AS ENUM (
  'pending',
  'accepted',
  'declined',
  'completed'
);

-- User roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Freelancer profiles table
CREATE TABLE public.freelancer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  bio TEXT,
  avatar_url TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.freelancer_profiles ENABLE ROW LEVEL SECURITY;

-- Freelancer verified categories
CREATE TABLE public.freelancer_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE NOT NULL,
  category freelancer_category NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (freelancer_id, category)
);

ALTER TABLE public.freelancer_categories ENABLE ROW LEVEL SECURITY;

-- Portfolio items (previous work)
CREATE TABLE public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freelancer_id UUID REFERENCES public.freelancer_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  project_url TEXT,
  category freelancer_category NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

-- Assignments from companies/individuals
CREATE TABLE public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  company_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  required_category freelancer_category NOT NULL,
  budget_range TEXT,
  deadline DATE,
  status assignment_status NOT NULL DEFAULT 'pending',
  assigned_freelancer_id UUID REFERENCES public.freelancer_profiles(id),
  accepted_at TIMESTAMP WITH TIME ZONE,
  declined_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to check if freelancer is verified for a category
CREATE OR REPLACE FUNCTION public.is_verified_for_category(_freelancer_id UUID, _category freelancer_category)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.freelancer_categories
    WHERE freelancer_id = _freelancer_id
      AND category = _category
      AND is_verified = true
  )
$$;

-- Auto-create freelancer profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_freelancer()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.freelancer_profiles (user_id, email, full_name)
  VALUES (
    NEW.id, 
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email)
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'freelancer');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_freelancer();

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_freelancer_profiles_updated_at
  BEFORE UPDATE ON public.freelancer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_assignments_updated_at
  BEFORE UPDATE ON public.assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies

-- User roles: users can see their own roles, admins can see all
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Freelancer profiles: own profile readable, admins can manage
CREATE POLICY "Freelancers can view own profile"
  ON public.freelancer_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.freelancer_profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update profiles"
  ON public.freelancer_profiles FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert profiles"
  ON public.freelancer_profiles FOR INSERT
  WITH CHECK (true);

-- Freelancer categories: own categories readable, admins can manage
CREATE POLICY "Freelancers can view own categories"
  ON public.freelancer_categories FOR SELECT
  USING (
    freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage categories"
  ON public.freelancer_categories FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can request categories"
  ON public.freelancer_categories FOR INSERT
  WITH CHECK (
    freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

-- Portfolio items: freelancers can manage their own
CREATE POLICY "Freelancers can view own portfolio"
  ON public.portfolio_items FOR SELECT
  USING (
    freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Freelancers can add portfolio items"
  ON public.portfolio_items FOR INSERT
  WITH CHECK (
    freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Freelancers can delete own portfolio items"
  ON public.portfolio_items FOR DELETE
  USING (
    freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all portfolios"
  ON public.portfolio_items FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Assignments: freelancers see matching verified categories, admins see all
CREATE POLICY "Freelancers can view matching assignments"
  ON public.assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.freelancer_profiles fp
      JOIN public.freelancer_categories fc ON fc.freelancer_id = fp.id
      WHERE fp.user_id = auth.uid()
        AND fc.category = assignments.required_category
        AND fc.is_verified = true
    )
  );

CREATE POLICY "Admins can manage all assignments"
  ON public.assignments FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Freelancers can update assigned assignments"
  ON public.assignments FOR UPDATE
  USING (
    assigned_freelancer_id IN (
      SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()
    )
  );