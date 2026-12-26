// Génère supabase/emylas_seed.sql à partir de src/data/defaultEvents.js.
import { writeFileSync } from 'node:fs';
import { defaultEvents } from '../src/data/defaultEvents.js';

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
const rows = defaultEvents.map((e) =>
    `  (${[e.slug, e.title, e.category, e.subtitle, e.summary, e.card_image, e.hero_image].map(q).join(', ')}, ${e.published}, ${e.sort_order}, ${q(JSON.stringify(e.content))}::jsonb)`);

writeFileSync(new URL('../supabase/emylas_seed.sql', import.meta.url),
`-- Généré par "npm run seed". Rejouable : ne remplace jamais un événement existant.
INSERT INTO public.emylas_events
  (slug, title, category, subtitle, summary, card_image, hero_image, published, sort_order, content)
VALUES
${rows.join(',\n')}
ON CONFLICT (slug) DO NOTHING;
`);
