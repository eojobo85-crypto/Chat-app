// ZOLVIA service worker: lets the phone install the app. Always asks the internet first, so updates show at once.
const CACHE = 'zolvia-shell-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // never touch Supabase or other sites
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(hit => hit || new Response('You are offline. Open ZOLVIA again when you have internet.', { status: 503, headers: { 'content-type': 'text/plain' } })))
  );
});
