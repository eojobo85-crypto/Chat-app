
//////////////// ZOLVIA service worker (if the first line looks odd, that is fine)
const CACHE = 'zolvia-shell-2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const FILES = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
async function tell(msg) { for (const c of await self.clients.matchAll()) c.postMessage(msg); }
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin;
  if (r.method !== 'GET' || (!own && !FILES.test(r.url))) return;   // never touch Supabase or other sites
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(r);
    const fresh = fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') {
        if (hit && own && res.ok) {
          const a = hit.headers.get('etag'), b = res.headers.get('etag');
          if (a && b && a !== b) tell('zolvia-updated');
        }
        cache.put(r, res.clone());
      }
      return res;
    });
    if (hit) { fresh.catch(() => {}); return hit; }          // instant from memory, refresh in background
    return fresh.catch(() => new Response('You are offline. Open ZOLVIA again when you have internet.', { status: 503, headers: { 'content-type': 'text/plain' } }));
  })());
});
