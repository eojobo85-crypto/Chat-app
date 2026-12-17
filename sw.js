//////////////////////////////////////////////////////////////////
// ZOLVIA service worker: always tries the newest file first, uses the saved copy if the network is slow or offline
const CACHE = 'zolvia-shell-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const FILES = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin;
  if (r.method !== 'GET' || (!own && !FILES.test(r.url))) return;   // never touch Supabase or other sites
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(r, own ? { cache: 'no-cache' } : undefined).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(r, res.clone());
      return res;
    });
    const hit = await cache.match(r);
    if (!hit) return net.catch(() => new Response('You are offline. Open ZOLVIA again when you have internet.', { status: 503, headers: { 'content-type': 'text/plain' } }));
    if (!own) { e.waitUntil(net.catch(() => {})); return hit; }          // fonts and libraries never change: instant
    const slow = new Promise(res => setTimeout(() => res(hit), 1500));   // our own files: newest first, saved copy if slow
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(() => hit), slow]);
  })());
});
