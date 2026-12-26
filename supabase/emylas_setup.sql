-- ============================================================
-- Emylas dans le projet Supabase partagé avec Atelier Gesta.
-- Rejouable sans risque. À exécuter AVANT de créer le compte de Maxime :
-- les policies de Gesta donnent accès à tout compte connecté, et c'est la
-- section 6 qui en exclut les comptes Emylas.
-- ============================================================

-- 1. Comptes autorisés à gérer Emylas
CREATE TABLE IF NOT EXISTS public.emylas_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE
);
ALTER TABLE public.emylas_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.emylas_admins FROM anon, authenticated;

-- SECURITY DEFINER : lit emylas_admins, que personne ne peut lire directement.
CREATE OR REPLACE FUNCTION public.emylas_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.emylas_admins WHERE user_id = auth.uid());
$$;
REVOKE EXECUTE ON FUNCTION public.emylas_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.emylas_is_admin() TO anon, authenticated, service_role;

-- 2. Textes et photos de l'accueil
CREATE TABLE IF NOT EXISTS public.emylas_content (
  key        text PRIMARY KEY,
  value      text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.emylas_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Emylas public read" ON public.emylas_content;
CREATE POLICY "Emylas public read" ON public.emylas_content FOR SELECT USING (true);
DROP POLICY IF EXISTS "Emylas admin write" ON public.emylas_content;
CREATE POLICY "Emylas admin write" ON public.emylas_content FOR ALL TO authenticated
  USING ((SELECT public.emylas_is_admin())) WITH CHECK ((SELECT public.emylas_is_admin()));

GRANT SELECT ON public.emylas_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emylas_content TO authenticated, service_role;

-- 3. Pages événement
CREATE TABLE IF NOT EXISTS public.emylas_events (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title      text NOT NULL,
  category   text NOT NULL DEFAULT '',
  subtitle   text NOT NULL DEFAULT '',
  summary    text NOT NULL DEFAULT '',
  card_image text NOT NULL DEFAULT '',
  hero_image text NOT NULL DEFAULT '',
  content    jsonb NOT NULL,
  published  boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.emylas_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Emylas public read published" ON public.emylas_events;
CREATE POLICY "Emylas public read published" ON public.emylas_events FOR SELECT USING (published);
DROP POLICY IF EXISTS "Emylas admin manage" ON public.emylas_events;
CREATE POLICY "Emylas admin manage" ON public.emylas_events FOR ALL TO authenticated
  USING ((SELECT public.emylas_is_admin())) WITH CHECK ((SELECT public.emylas_is_admin()));

GRANT SELECT ON public.emylas_events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emylas_events TO authenticated, service_role;

-- 4. Demandes de devis, visites, abonnements aux notifications
CREATE TABLE IF NOT EXISTS public.emylas_requests (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  structure  text NOT NULL CHECK (length(structure) BETWEEN 1 AND 200),
  email      text NOT NULL CHECK (length(email) BETWEEN 3 AND 200),
  phone      text NOT NULL CHECK (length(phone) <= 40),
  people     int  CHECK (people >= 0),
  place      text NOT NULL CHECK (length(place) <= 300),
  message    text NOT NULL DEFAULT '' CHECK (length(message) <= 5000),
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  notified   boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.emylas_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Emylas public insert" ON public.emylas_requests;
CREATE POLICY "Emylas public insert" ON public.emylas_requests FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Emylas admin manage" ON public.emylas_requests;
CREATE POLICY "Emylas admin manage" ON public.emylas_requests FOR ALL TO authenticated
  USING ((SELECT public.emylas_is_admin())) WITH CHECK ((SELECT public.emylas_is_admin()));

-- Insertion limitée aux champs du formulaire (ni statut, ni date).
REVOKE ALL ON public.emylas_requests FROM anon, authenticated;
GRANT INSERT (id, structure, email, phone, people, place, message) ON public.emylas_requests TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.emylas_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emylas_requests TO service_role;

CREATE TABLE IF NOT EXISTS public.emylas_visits (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  path       text NOT NULL CHECK (length(path) <= 200),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS emylas_visits_created_at_idx ON public.emylas_visits (created_at);
ALTER TABLE public.emylas_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Emylas public insert" ON public.emylas_visits;
CREATE POLICY "Emylas public insert" ON public.emylas_visits FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Emylas admin read" ON public.emylas_visits;
CREATE POLICY "Emylas admin read" ON public.emylas_visits FOR SELECT TO authenticated
  USING ((SELECT public.emylas_is_admin()));

REVOKE ALL ON public.emylas_visits FROM anon, authenticated;
GRANT INSERT (path) ON public.emylas_visits TO anon, authenticated;
GRANT SELECT ON public.emylas_visits TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.emylas_push_subscriptions (
  endpoint   text PRIMARY KEY,
  p256dh     text NOT NULL,
  auth       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.emylas_push_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Emylas admin manage" ON public.emylas_push_subscriptions;
CREATE POLICY "Emylas admin manage" ON public.emylas_push_subscriptions FOR ALL TO authenticated
  USING ((SELECT public.emylas_is_admin())) WITH CHECK ((SELECT public.emylas_is_admin()));
REVOKE ALL ON public.emylas_push_subscriptions FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.emylas_push_subscriptions TO authenticated, service_role;

-- Statistiques agrégées. SECURITY INVOKER : la RLS s'applique, un non-admin
-- n'obtient que des zéros.
CREATE OR REPLACE FUNCTION public.emylas_stats(p_days int)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  WITH bounds AS (
    SELECT (now() AT TIME ZONE 'Europe/Paris')::date AS today, least(greatest(p_days, 1), 365) AS n
  ), days AS (
    SELECT generate_series(today - (n - 1), today, interval '1 day')::date AS day FROM bounds
  ), v AS (
    SELECT path, (created_at AT TIME ZONE 'Europe/Paris')::date AS day
    FROM public.emylas_visits
    WHERE created_at >= (SELECT min(day)::timestamp AT TIME ZONE 'Europe/Paris' FROM days)
  )
  SELECT jsonb_build_object(
    'total', (SELECT count(*) FROM v),
    'requests', (SELECT count(*) FROM public.emylas_requests
                 WHERE created_at >= (SELECT min(day)::timestamp AT TIME ZONE 'Europe/Paris' FROM days)),
    'days', (SELECT jsonb_agg(jsonb_build_object('day', d.day, 'visits', (SELECT count(*) FROM v WHERE v.day = d.day)) ORDER BY d.day) FROM days d),
    'pages', (SELECT coalesce(jsonb_agg(p), '[]'::jsonb) FROM (
                SELECT path, count(*) AS visits FROM v GROUP BY path ORDER BY count(*) DESC, path LIMIT 10) p)
  );
$$;
REVOKE EXECUTE ON FUNCTION public.emylas_stats(int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.emylas_stats(int) TO authenticated;

-- 5. Photos
INSERT INTO storage.buckets (id, name, public) VALUES ('emylas', 'emylas', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Emylas admin manage bucket" ON storage.objects;
CREATE POLICY "Emylas admin manage bucket" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'emylas' AND (SELECT public.emylas_is_admin()))
  WITH CHECK (bucket_id = 'emylas' AND (SELECT public.emylas_is_admin()));

-- 6. Cloisonnement : un compte Emylas n'accède à rien chez Gesta.
-- Les policies RESTRICTIVE s'ajoutent (ET) aux policies existantes de Gesta,
-- sans les modifier ; elles ne changent rien pour Mathilde ni pour les
-- visiteurs. Conséquence : ne jamais inscrire dans emylas_admins un compte
-- qui sert aussi à administrer Gesta.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['orders', 'products', 'reviews', 'contact_requests',
                           'push_subscriptions', 'site_content', 'analytics_events'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS "Emylas accounts excluded" ON public.%I', t);
      EXECUTE format('CREATE POLICY "Emylas accounts excluded" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated '
        'USING (NOT (SELECT public.emylas_is_admin())) WITH CHECK (NOT (SELECT public.emylas_is_admin()))', t);
    END IF;
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Emylas accounts excluded" ON storage.objects;
CREATE POLICY "Emylas accounts excluded" ON storage.objects AS RESTRICTIVE FOR ALL TO authenticated
  USING (bucket_id = 'emylas' OR NOT (SELECT public.emylas_is_admin()))
  WITH CHECK (bucket_id = 'emylas' OR NOT (SELECT public.emylas_is_admin()));
