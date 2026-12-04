CREATE TABLE public.analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  country_a text NOT NULL,
  country_b text NOT NULL,
  product_description text NOT NULL,
  doc_a_name text NOT NULL,
  doc_b_name text NOT NULL,
  doc_a_pages integer NOT NULL DEFAULT 0,
  doc_b_pages integer NOT NULL DEFAULT 0,
  requirements_count integer NOT NULL DEFAULT 0,
  conflicts_count integer NOT NULL DEFAULT 0,
  unverified_count integer NOT NULL DEFAULT 0,
  result jsonb NOT NULL
);
CREATE INDEX analyses_created_at_idx ON public.analyses (created_at DESC);
GRANT SELECT ON public.analyses TO anon, authenticated;
GRANT ALL ON public.analyses TO service_role;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read analyses" ON public.analyses FOR SELECT TO anon, authenticated USING (true);