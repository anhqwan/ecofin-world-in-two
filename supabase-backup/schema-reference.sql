-- EcoFin schema reference copied from the project's applied baseline migration.
-- This is not a pg_dump and does not include system schemas, Auth, Storage contents,
-- extensions, roles, database-level settings, or a complete live catalog export.
-- Review before applying to a destination database.

CREATE TABLE IF NOT EXISTS public.reader_bookmarks (
  user_id uuid NOT NULL,
  canonical_url text NOT NULL CHECK (char_length(canonical_url) BETWEEN 1 AND 4096 AND canonical_url ~ '^https?://'),
  story_id text NOT NULL CHECK (char_length(story_id) BETWEEN 1 AND 128),
  headline text NOT NULL CHECK (char_length(headline) BETWEEN 1 AND 2000),
  publisher text NOT NULL CHECK (char_length(publisher) BETWEEN 1 AND 200),
  source_id text NOT NULL CHECK (char_length(source_id) BETWEEN 1 AND 100),
  original_url text NOT NULL CHECK (char_length(original_url) BETWEEN 1 AND 4096 AND original_url ~ '^https?://'),
  image_url text CHECK (image_url IS NULL OR (char_length(image_url) <= 4096 AND image_url ~ '^https://')),
  image_original_url text CHECK (image_original_url IS NULL OR (char_length(image_original_url) <= 4096 AND image_original_url ~ '^https://')),
  category text NOT NULL CHECK (category IN ('vietnam', 'world', 'economy', 'finance', 'markets')),
  language text NOT NULL CHECK (language IN ('vi', 'en')),
  published_at timestamptz NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, canonical_url)
);
GRANT SELECT, INSERT, DELETE ON public.reader_bookmarks TO authenticated;
GRANT ALL ON public.reader_bookmarks TO service_role;
REVOKE ALL ON public.reader_bookmarks FROM PUBLIC, anon;
REVOKE UPDATE, TRUNCATE, REFERENCES, TRIGGER ON public.reader_bookmarks FROM authenticated;
ALTER TABLE public.reader_bookmarks ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reader_bookmarks' AND policyname='Readers select own bookmarks') THEN
    CREATE POLICY "Readers select own bookmarks" ON public.reader_bookmarks FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reader_bookmarks' AND policyname='Readers insert own bookmarks') THEN
    CREATE POLICY "Readers insert own bookmarks" ON public.reader_bookmarks FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reader_bookmarks' AND policyname='Readers delete own bookmarks') THEN
    CREATE POLICY "Readers delete own bookmarks" ON public.reader_bookmarks FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS reader_bookmarks_reader_saved ON public.reader_bookmarks (user_id, saved_at DESC);
