# Emylas — www.emylas.fr

Site vitrine (React + Vite) avec édition sur place et admin installable sur téléphone (`/admin/`).
Hébergement : GitHub Pages. Données et photos : projet Supabase partagé avec Atelier Gesta, dans des tables `emylas_*` cloisonnées.

## Commandes
- `npm run dev` : développement (écrit dans la vraie base une fois connecté)
- `npm run build` puis `npm run preview` : version de production en local

## Mise en service (une seule fois, dans cet ordre)
1. Supabase → SQL Editor : exécuter `supabase/emylas_setup.sql`, puis `supabase/emylas_seed.sql`.
2. Supabase → Edge Functions → Secrets : vérifier que `ADMIN_EMAILS` contient uniquement l'email de Mathilde. Si ce secret est vide, les fonctions Stripe de Gesta acceptent n'importe quel compte connecté.
3. Supabase → Authentication → Users : créer le compte de Maxime, puis exécuter dans le SQL Editor :
   `INSERT INTO emylas_admins SELECT id FROM auth.users WHERE email = 'EMAIL_DE_MAXIME';`
   Ne jamais y inscrire un compte qui administre aussi Gesta : il perdrait l'accès à Gesta.
4. Supabase → Edge Functions : créer `emylas-notify` avec le contenu de `supabase/functions/emylas-notify/index.ts` (notifications ; le reste fonctionne sans).
5. GitHub → Settings → Pages → Source : choisir « GitHub Actions » **avant** de fusionner dans `main`, sinon le site en ligne casse.
6. Fusionner dans `main` : le site se déploie seul.

## À savoir
- Les modifications sont visibles immédiatement par les visiteurs. Les pages lues par Google sont régénérées toutes les 6 heures ; GitHub suspend cette tâche après 60 jours sans commit (la réactiver dans l'onglet Actions).
- `media/` contient les originaux et n'est pas publié ; les versions allégées sont dans `public/media/`.
