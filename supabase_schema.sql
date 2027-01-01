-- batuhdede.me veritabanı şeması. Supabase SQL Editor'de tamamını çalıştır.
-- Önce aşağıdaki YOUR-USER-UUID-HERE yerine panel kullanıcısının UUID'sini yaz
-- (Authentication > Users). Gerçek UUID'yi depoya commit etme.
--
-- Herkes okuyabilir, yalnızca bu kullanıcı yazabilir.
-- Çevrilebilir alanlarda temel sütun İngilizcedir; diğerleri _tr / _de / _es.

-- İsim ve unvan (tek satır)
CREATE TABLE public.about_me (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  role text,
  role_tr text,
  role_de text,
  role_es text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 'maintenance_mode' satırı varsa site bakım modundadır
CREATE TABLE public.section_order (
  section_id text PRIMARY KEY,
  order_index integer DEFAULT 0
);

CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  title_tr text,
  title_de text,
  title_es text,
  slug text NOT NULL,
  description text,
  description_tr text,
  description_de text,
  description_es text,
  link text,
  github text,
  image text,
  tags jsonb DEFAULT '[]',
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT check_project_link CHECK (link IS NULL OR link ~ '^https?://|^/[^/]'),
  CONSTRAINT check_project_github CHECK (github IS NULL OR github ~ '^https?://|^/[^/]'),
  CONSTRAINT check_project_image CHECK (image IS NULL OR image ~ '^https?://|^/[^/]'),
  CONSTRAINT check_project_desc_length CHECK (char_length(description) <= 5000),
  CONSTRAINT check_project_desc_tr_length CHECK (description_tr IS NULL OR char_length(description_tr) <= 5000),
  CONSTRAINT check_project_desc_de_length CHECK (description_de IS NULL OR char_length(description_de) <= 5000),
  CONSTRAINT check_project_desc_es_length CHECK (description_es IS NULL OR char_length(description_es) <= 5000)
);
CREATE UNIQUE INDEX projects_slug_key ON public.projects (slug);

CREATE TABLE public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects (id) ON DELETE CASCADE,
  image_url text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT check_project_images_url CHECK (image_url ~ '^https?://|^/[^/]')
);
CREATE INDEX idx_project_images_project_id ON public.project_images (project_id);

-- content: Markdown. date: YYYY-AA-GG (eski kayıtlarda serbest metin)
CREATE TABLE public.blogs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  title_tr text,
  title_de text,
  title_es text,
  slug text NOT NULL,
  excerpt text,
  excerpt_tr text,
  excerpt_de text,
  excerpt_es text,
  content text,
  content_tr text,
  content_de text,
  content_es text,
  date text,
  image_url text,
  is_published boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT check_blog_image_url CHECK (image_url IS NULL OR image_url ~ '^https?://|^/[^/]'),
  CONSTRAINT check_blog_excerpt_length CHECK (char_length(excerpt) <= 2000),
  CONSTRAINT check_blog_content_length CHECK (char_length(content) <= 100000)
);
CREATE UNIQUE INDEX blogs_slug_key ON public.blogs (slug);

CREATE TABLE public.blog_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_id uuid NOT NULL REFERENCES public.blogs (id) ON DELETE CASCADE,
  image_url text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT check_blog_images_url CHECK (image_url ~ '^https?://|^/[^/]')
);
CREATE INDEX idx_blog_images_blog_id ON public.blog_images (blog_id);

CREATE TABLE public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  url text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT check_social_url CHECK (url IS NULL OR url ~ '^https?://|^mailto:')
);

CREATE TABLE public.contact_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  label_tr text,
  label_de text,
  label_es text,
  email text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Kayıt sınırı: ele geçirilmiş bir oturum tabloları şişiremesin
CREATE FUNCTION public.enforce_resource_limits() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  current_rows bigint;
BEGIN
  EXECUTE format('SELECT count(*) FROM %I', TG_TABLE_NAME) INTO current_rows;
  IF current_rows >= TG_ARGV[0]::bigint THEN
    RAISE EXCEPTION 'Maximum % limit reached (%)', TG_TABLE_NAME, TG_ARGV[0];
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER check_section_order_limit BEFORE INSERT ON public.section_order
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(100);
CREATE TRIGGER check_projects_limit BEFORE INSERT ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(100);
CREATE TRIGGER check_project_images_limit BEFORE INSERT ON public.project_images
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(500);
CREATE TRIGGER check_blogs_limit BEFORE INSERT ON public.blogs
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(200);
CREATE TRIGGER check_blog_images_limit BEFORE INSERT ON public.blog_images
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(500);
CREATE TRIGGER check_social_links_limit BEFORE INSERT ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(50);
CREATE TRIGGER check_contact_emails_limit BEFORE INSERT ON public.contact_emails
  FOR EACH ROW EXECUTE FUNCTION public.enforce_resource_limits(20);

-- RLS: herkes okur, yalnızca panel kullanıcısı yazar
DO $$
DECLARE
  admin constant uuid := 'YOUR-USER-UUID-HERE';
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'about_me', 'section_order', 'projects', 'project_images',
    'blogs', 'blog_images', 'social_links', 'contact_emails'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Admin insert" ON public.%I FOR INSERT WITH CHECK ((SELECT auth.uid()) = %L::uuid)', t, admin);
    EXECUTE format('CREATE POLICY "Admin update" ON public.%I FOR UPDATE USING ((SELECT auth.uid()) = %L::uuid)', t, admin);
    EXECUTE format('CREATE POLICY "Admin delete" ON public.%I FOR DELETE USING ((SELECT auth.uid()) = %L::uuid)', t, admin);
    IF t <> 'blogs' THEN
      EXECUTE format('CREATE POLICY "Public read" ON public.%I FOR SELECT USING (true)', t);
    END IF;
  END LOOP;
END $$;

-- Taslak yazıları yalnızca giriş yapan kullanıcı görür
CREATE POLICY "Public read published blogs" ON public.blogs
  FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "Authenticated read blogs" ON public.blogs
  FOR SELECT TO authenticated USING (true);
