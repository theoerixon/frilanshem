
-- Drop dependent policies temporarily
DROP POLICY IF EXISTS "Freelancers can view matching assignments metadata" ON public.assignments;
DROP POLICY IF EXISTS "Freelancers can claim pending assignments" ON public.assignments;

DROP VIEW IF EXISTS public.assignments_public;
DROP FUNCTION IF EXISTS public.is_verified_for_category(uuid, public.freelancer_category);

ALTER TABLE public.freelancer_categories
  ALTER COLUMN category TYPE text USING category::text;

ALTER TABLE public.assignments
  ALTER COLUMN required_category TYPE text USING required_category::text;

ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS is_custom_category boolean NOT NULL DEFAULT false;

-- Recreate the policies with text comparison
CREATE POLICY "Freelancers can view matching assignments metadata"
  ON public.assignments FOR SELECT
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    OR (
      assigned_freelancer_id IN (SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid())
      AND status = ANY (ARRAY['accepted'::assignment_status, 'completed'::assignment_status])
    )
    OR (
      status = 'pending'::assignment_status
      AND EXISTS (
        SELECT 1 FROM public.freelancer_profiles fp
        JOIN public.freelancer_categories fc ON fc.freelancer_id = fp.id
        WHERE fp.user_id = auth.uid()
          AND fc.category = assignments.required_category
      )
    )
  );

CREATE POLICY "Freelancers can claim pending assignments"
  ON public.assignments FOR UPDATE
  USING (
    status = 'pending'::assignment_status
    AND assigned_freelancer_id IS NULL
    AND EXISTS (
      SELECT 1 FROM public.freelancer_profiles fp
      JOIN public.freelancer_categories fc ON fc.freelancer_id = fp.id
      WHERE fp.user_id = auth.uid()
        AND fc.category = assignments.required_category
    )
    AND NOT has_incomplete_assignment((SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid() LIMIT 1))
  )
  WITH CHECK (
    status = 'accepted'::assignment_status
    AND assigned_freelancer_id IN (SELECT fp.id FROM public.freelancer_profiles fp WHERE fp.user_id = auth.uid())
  );

-- Recreate is_verified_for_category with text signature
CREATE OR REPLACE FUNCTION public.is_verified_for_category(_freelancer_id uuid, _category text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.freelancer_categories
    WHERE freelancer_id = _freelancer_id AND category = _category AND is_verified = true
  )
$$;

-- Recreate assignments_public view
CREATE VIEW public.assignments_public AS
SELECT id, title, description, company_name,
  NULL::text AS contact_email,
  NULL::text AS contact_phone,
  required_category, budget_range, deadline, status,
  assigned_freelancer_id, created_at, updated_at,
  accepted_at, declined_at, county, municipality, city,
  expires_at, is_custom_category
FROM public.assignments;

GRANT SELECT ON public.assignments_public TO authenticated, anon;

-- Allow freelancers to update/delete their own categories
DROP POLICY IF EXISTS "Freelancers can update own categories" ON public.freelancer_categories;
CREATE POLICY "Freelancers can update own categories"
  ON public.freelancer_categories FOR UPDATE
  USING (freelancer_id IN (SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()))
  WITH CHECK (freelancer_id IN (SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()));

DROP POLICY IF EXISTS "Freelancers can delete own categories" ON public.freelancer_categories;
CREATE POLICY "Freelancers can delete own categories"
  ON public.freelancer_categories FOR DELETE
  USING (freelancer_id IN (SELECT id FROM public.freelancer_profiles WHERE user_id = auth.uid()));

-- RPC: set freelancer's categories atomically
CREATE OR REPLACE FUNCTION public.set_my_categories(p_categories text[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_freelancer_id uuid;
  v_cat text;
BEGIN
  SELECT id INTO v_freelancer_id FROM public.freelancer_profiles WHERE user_id = auth.uid();
  IF v_freelancer_id IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  DELETE FROM public.freelancer_categories
  WHERE freelancer_id = v_freelancer_id
    AND NOT (category = ANY(COALESCE(p_categories, ARRAY[]::text[])));

  IF p_categories IS NOT NULL THEN
    FOREACH v_cat IN ARRAY p_categories LOOP
      IF length(trim(v_cat)) > 0 THEN
        INSERT INTO public.freelancer_categories (freelancer_id, category, is_verified, verified_at)
        VALUES (v_freelancer_id, v_cat, true, now())
        ON CONFLICT (freelancer_id, category) DO NOTHING;
      END IF;
    END LOOP;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_my_categories(text[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.set_my_categories(text[]) TO authenticated;

-- RPC: list custom categories from assignments
CREATE OR REPLACE FUNCTION public.get_custom_categories()
RETURNS TABLE(category text, usage_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT required_category AS category, COUNT(*) AS usage_count
  FROM public.assignments
  WHERE is_custom_category = true AND required_category IS NOT NULL
  GROUP BY required_category
  ORDER BY usage_count DESC, required_category ASC;
$$;

GRANT EXECUTE ON FUNCTION public.get_custom_categories() TO authenticated;
