// Génère le HTML complet de chaque page (lisible par Google sans JavaScript),
// les redirections des anciennes adresses, 404.html et sitemap.xml.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';
import { SITE_URL, defaultEvents, eventPath, pageMeta, render } from '../dist-ssr/entry-server.js';

const env = loadEnv('production', process.cwd());
const headers = { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` };

async function read(query) {
    const res = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/${query}`, { headers });
    const body = await res.json();
    if (body.code === 'PGRST205') return null; // table pas encore créée
    // Mieux vaut garder le site déjà en ligne que publier un contenu périmé.
    if (!res.ok) throw new Error(`Supabase ${res.status} : ${JSON.stringify(body)}`);
    return body;
}

async function loadSnapshot() {
    const [events, content] = await Promise.all([
        read('emylas_events?select=*&published=is.true&order=sort_order'),
        read('emylas_content?select=key,value'),
    ]);
    if (!events || !content) {
        console.warn('Tables Emylas absentes : contenu d\'origine utilisé.');
        return { content: {}, events: defaultEvents };
    }
    return { content: Object.fromEntries(content.map((r) => [r.key, r.value])), events };
}

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const template = readFileSync('dist/index.html', 'utf-8');
const snapshot = await loadSnapshot();
const snapshotTag = `<script id="snapshot" type="application/json">${JSON.stringify(snapshot).replace(/</g, '\\u003c')}</script>`;

function write(path, html) {
    const file = path.endsWith('/') ? `dist${path}index.html` : `dist${path}`;
    mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
    writeFileSync(file, html);
}

// Fonctions de remplacement : le contenu peut contenir des "$".
const page = (head, app) => template
    .replace('<!--head-->', () => head)
    .replace('<!--snapshot-->', () => snapshotTag)
    .replace('<!--app-->', () => app);

const publicPaths = ['/', ...snapshot.events.map(eventPath)];
for (const path of publicPaths) {
    const { title, description, image = '/og-image.jpg' } = pageMeta(path, snapshot.events);
    write(path, page([
        `<title>${escape(title)}</title>`,
        `<meta name="description" content="${escape(description)}">`,
        `<link rel="canonical" href="${SITE_URL}${path}">`,
        `<meta property="og:title" content="${escape(title)}">`,
        `<meta property="og:description" content="${escape(description)}">`,
        `<meta property="og:url" content="${SITE_URL}${path}">`,
        `<meta property="og:image" content="${escape(new URL(image, SITE_URL))}">`,
    ].join('\n    '), render(path, snapshot)));
}

// Page servie pour une adresse inconnue, dont un événement publié depuis le
// dernier déploiement : l'application le charge alors depuis la base.
write('/404.html', page(`<title>${escape(pageMeta('/', []).title)}</title>`, ''));

const adminHead = [
    '<title>Emylas Admin</title>',
    '<meta name="robots" content="noindex, nofollow">',
    '<link rel="manifest" href="/manifest.json">',
    '<meta name="theme-color" content="#0e0e0e">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="Emylas Admin">',
].join('\n    ');
for (const path of ['/admin/', '/admin/demandes/', '/admin/stats/', '/admin/reglages/']) write(path, page(adminHead, ''));

const OLD_PAGES = {
    '/projet-meeting.html': '/evenements/meeting-chaussette/',
    '/projet-mascotte.html': '/evenements/ecole-de-l-invisible/',
    '/projet-gala.html': '/evenements/show-de-gymnastique/',
};
for (const [from, to] of Object.entries(OLD_PAGES)) {
    write(from, `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Page déplacée</title><link rel="canonical" href="${SITE_URL}${to}"><meta http-equiv="refresh" content="0; url=${to}"></head><body><a href="${to}">Page déplacée</a></body></html>\n`);
}

write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicPaths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`${publicPaths.length} pages publiques générées.`);
process.exit(0);
