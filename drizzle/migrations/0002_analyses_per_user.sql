DROP POLICY "Anyone can read analyses" ON public.analyses;
REVOKE ALL ON public.analyses FROM anon;
ALTER TABLE public.analyses ADD COLUMN user_id uuid NOT NULL DEFAULT auth.uid();
CREATE INDEX analyses_user_created_idx ON public.analyses (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.analyses TO authenticated;
CREATE POLICY "Users read own analyses" ON public.analyses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users add own analyses" ON public.analyses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users delete own analyses" ON public.analyses FOR DELETE TO authenticated USING (user_id = auth.uid());
REVOKE EXECUTE ON FUNCTION public.analysis_stats() FROM anon;