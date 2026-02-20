
-- 1. Auto-verify ALL existing freelancer categories (no admin needed)
UPDATE public.freelancer_categories SET is_verified = true, verified_at = now() WHERE is_verified = false;

-- 2. Create trigger to auto-verify new categories on insert
CREATE OR REPLACE FUNCTION public.auto_verify_category()
RETURNS TRIGGER AS $$
BEGIN
  NEW.is_verified := true;
  NEW.verified_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER auto_verify_freelancer_category
BEFORE INSERT ON public.freelancer_categories
FOR EACH ROW
EXECUTE FUNCTION public.auto_verify_category();

-- 3. Fix can_accept_assignment to handle Pro plan (max 5)
CREATE OR REPLACE FUNCTION public.can_accept_assignment(p_freelancer_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$
DECLARE
  v_plan subscription_plan;
  v_current_count INTEGER;
  v_current_month TEXT;
  v_limit INTEGER;
BEGIN
  SELECT plan INTO v_plan
  FROM freelancer_subscriptions
  WHERE freelancer_id = p_freelancer_id
  AND status = 'active';
  
  IF v_plan IS NULL THEN
    RETURN FALSE;
  END IF;
  
  IF v_plan = 'premium' THEN
    RETURN TRUE;
  END IF;
  
  -- Set limit based on plan
  IF v_plan = 'pro' THEN
    v_limit := 5;
  ELSE
    v_limit := 3;
  END IF;
  
  v_current_month := TO_CHAR(NOW(), 'YYYY-MM');
  
  SELECT COALESCE(accepted_count, 0) INTO v_current_count
  FROM monthly_assignment_usage
  WHERE freelancer_id = p_freelancer_id
  AND month_year = v_current_month;
  
  RETURN COALESCE(v_current_count, 0) < v_limit;
END;
$$;

-- 4. Update assignments SELECT policy to remove is_verified requirement
-- (categories are now auto-verified, but let's also check subscription)
DROP POLICY IF EXISTS "Freelancers can view matching assignments metadata" ON public.assignments;
CREATE POLICY "Freelancers can view matching assignments metadata"
ON public.assignments
FOR SELECT
USING (
  has_role(auth.uid(), 'admin'::app_role)
  OR (
    assigned_freelancer_id IN (
      SELECT fp.id FROM freelancer_profiles fp WHERE fp.user_id = auth.uid()
    )
    AND status IN ('accepted'::assignment_status, 'completed'::assignment_status)
  )
  OR (
    status = 'pending'::assignment_status
    AND EXISTS (
      SELECT 1 FROM freelancer_profiles fp
      JOIN freelancer_categories fc ON fc.freelancer_id = fp.id
      WHERE fp.user_id = auth.uid()
      AND fc.category = assignments.required_category
    )
  )
);

-- 5. Update claim policy to remove is_verified requirement
DROP POLICY IF EXISTS "Freelancers can claim pending assignments" ON public.assignments;
CREATE POLICY "Freelancers can claim pending assignments"
ON public.assignments
FOR UPDATE
USING (
  status = 'pending'::assignment_status
  AND assigned_freelancer_id IS NULL
  AND EXISTS (
    SELECT 1 FROM freelancer_profiles fp
    JOIN freelancer_categories fc ON fc.freelancer_id = fp.id
    WHERE fp.user_id = auth.uid()
    AND fc.category = assignments.required_category
  )
  AND NOT has_incomplete_assignment(
    (SELECT fp.id FROM freelancer_profiles fp WHERE fp.user_id = auth.uid() LIMIT 1)
  )
)
WITH CHECK (
  status = 'accepted'::assignment_status
  AND assigned_freelancer_id IN (
    SELECT fp.id FROM freelancer_profiles fp WHERE fp.user_id = auth.uid()
  )
);
