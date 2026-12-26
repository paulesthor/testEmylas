// Notification push lors d'une nouvelle demande de devis Emylas.
// Appelée par le site avec l'identifiant de la demande : le contenu est relu
// en base et chaque demande ne notifie qu'une fois, donc un appel public ne
// permet pas d'envoyer un message arbitraire.
// Réutilise les clés VAPID déjà configurées pour Gesta dans ce projet.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

const ALLOWED_ORIGINS = ['https://www.emylas.fr', 'https://emylas.fr', 'http://localhost:5173']

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin') ?? ''
  const headers = {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }
  if (req.method === 'OPTIONS') return new Response(null, { headers })

  try {
    const { id } = await req.json()
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

    const { data: request } = await supabase
      .from('emylas_requests')
      .update({ notified: true })
      .eq('id', id)
      .eq('notified', false)
      .select('structure, place')
      .maybeSingle()
    if (!request) return new Response(null, { status: 204, headers })

    webpush.setVapidDetails(
      Deno.env.get('VAPID_SUBJECT') ?? 'https://www.emylas.fr',
      Deno.env.get('VAPID_PUBLIC_KEY')!,
      Deno.env.get('VAPID_PRIVATE_KEY')!,
    )
    const payload = JSON.stringify({ title: 'Nouvelle demande de devis', body: `${request.structure} — ${request.place}` })
    const { data: subs } = await supabase.from('emylas_push_subscriptions').select('*')

    await Promise.all((subs ?? []).map(async (sub) => {
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload)
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode
        if (status === 404 || status === 410) {
          await supabase.from('emylas_push_subscriptions').delete().eq('endpoint', sub.endpoint)
        } else console.error('Push:', err)
      }
    }))
    return new Response(null, { status: 204, headers })
  } catch (err) {
    console.error('emylas-notify:', err)
    return new Response(null, { status: 500, headers })
  }
})
