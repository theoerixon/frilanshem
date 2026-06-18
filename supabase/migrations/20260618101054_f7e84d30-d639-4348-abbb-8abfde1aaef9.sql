
DROP FUNCTION IF EXISTS public.get_custom_categories();

CREATE FUNCTION public.get_custom_categories()
RETURNS TABLE(category text, label text, usage_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  WITH all_categories AS (
    SELECT category FROM public.freelancer_requests WHERE category LIKE 'annat:%'
    UNION ALL
    SELECT required_category AS category FROM public.assignments
    WHERE is_custom_category = true OR required_category LIKE 'annat:%'
  )
  SELECT
    category,
    CASE WHEN category LIKE 'annat:%' THEN substring(category from 7) ELSE category END AS label,
    COUNT(*) AS usage_count
  FROM all_categories
  WHERE category IS NOT NULL AND length(trim(category)) > 0
  GROUP BY category
  ORDER BY usage_count DESC, label ASC
  LIMIT 100;
$$;

GRANT EXECUTE ON FUNCTION public.get_custom_categories() TO authenticated;
