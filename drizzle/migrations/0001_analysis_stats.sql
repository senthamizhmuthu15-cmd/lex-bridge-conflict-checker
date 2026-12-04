CREATE FUNCTION public.analysis_stats()
RETURNS TABLE(total_analyses bigint, total_requirements bigint, total_conflicts bigint, total_unverified bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$
  SELECT count(*)::bigint,
         coalesce(sum(requirements_count), 0)::bigint,
         coalesce(sum(conflicts_count), 0)::bigint,
         coalesce(sum(unverified_count), 0)::bigint
  FROM public.analyses
$$;
REVOKE EXECUTE ON FUNCTION public.analysis_stats() FROM public;
GRANT EXECUTE ON FUNCTION public.analysis_stats() TO anon, authenticated, service_role;