//////////////////////////////////////////////////////////////////
// ZOLVIA service worker v4
// zolvia12.html (the fast single-file app): opens instantly from the saved copy, then quietly checks for a newer one.
// Every other file: newest first, saved copy if the network is slow or offline (as before).
const CACHE = 'zolvia-shell-4';
const PAGE = new URL('zolvia12.html', self.location).href;
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async cache => {
    try { await cache.put(PAGE, await fetch(PAGE, { cache: 'reload' }).then(r => { if (!r.ok) throw 0; return r; })); } catch (x) {}
    try { if (!(await cache.match(LIB))) await cache.put(LIB, await fetch(LIB, { mode: 'no-cors' })); } catch (x) {}
  }));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
const FILES = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const stamp = r => (r && (r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length'))) || '';

async function fastPage(e) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(PAGE);
  const refresh = fetch(PAGE, { cache: 'no-cache' }).then(async res => {
    if (!res.ok) return;
    const changed = hit && stamp(res) !== stamp(hit);
    await cache.put(PAGE, res.clone());
    if (changed) (await self.clients.matchAll()).forEach(c => c.postMessage('zolvia-updated'));
    return res;
  });
  if (hit) { e.waitUntil(refresh.catch(() => {})); return hit; }
  return refresh.then(r => r || fetch(PAGE)).catch(() => new Response('You are offline. Open ZOLVIA again when you have internet.', { status: 503, headers: { 'content-type': 'text/plain' } }));
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  const own = u.origin === location.origin;
  if (r.method !== 'GET' || (!own && !FILES.test(r.url))) return;   // never touch Supabase or other sites
  if (own && r.mode === 'navigate' && u.pathname === new URL(PAGE).pathname) { e.respondWith(fastPage(e)); return; }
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
