// Service worker de l'admin (enregistré uniquement depuis /admin).
const CACHE = 'emylas-admin-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add('/admin/')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord ; le cache ne sert qu'à ouvrir l'app hors connexion.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const isAsset = url.pathname.startsWith('/assets/');
  if (!isAsset && e.request.mode !== 'navigate') return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && isAsset) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(async () => (await caches.match(e.request)) ?? (await caches.match('/admin/')) ?? Response.error())
  );
});

self.addEventListener('push', (e) => {
  let data = { title: 'Emylas', body: 'Nouvelle notification' };
  try { data = { ...data, ...e.data.json() }; } catch { /* charge utile vide */ }
  e.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: { url: '/admin/demandes/' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = e.notification.data?.url ?? '/admin/';
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then((list) => {
      const existing = list.find((c) => new URL(c.url).pathname.startsWith('/admin'));
      return existing ? existing.focus().then((c) => c.navigate(target)) : clients.openWindow(target);
    })
  );
});
