// Offline copy. scripts/build.mjs fills in the version and the file list.
const VERSION = '__VERSION__';
const PRECACHE = ['__PRECACHE__'];
const C = 'madia-' + VERSION;
const LANG = /\/assets\/lang\//;

// GitHub Pages lets browsers keep every file for 10 minutes: 'reload' and 'no-cache' skip that copy, so a
// new version never mixes with pages of the old one.
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // The language file (fetched on demand, so not in the list above) moves to the new cache: a phone
    // offline right after an update keeps its language. It refreshes itself at the next online start.
    const cur = await caches.open(C);
    for (const k of await caches.keys()) {
      if (!k.startsWith('madia-') || k === C) continue;
      const old = await caches.open(k);
      for (const req of await old.keys()) if (LANG.test(req.url) && !(await cur.match(req))) await cur.put(req, await old.match(req));
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

// The page asks for its language file once the worker is running: on a first visit that file was
// downloaded before the worker existed, so without this an offline start would fall back to Italian.
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.madia !== 'cache' || typeof d.url !== 'string') return;
  const url = new URL(d.url, self.location.href);
  if (url.origin !== self.location.origin || !LANG.test(url.pathname)) return;
  e.waitUntil(caches.open(C).then(async (c) => { if (!(await c.match(url.href))) await c.add(url.href); }).catch(() => {}));
});

// Pages: network first, the offline copy if the network fails or takes more than 4 s.
// Hashed files (/assets/, never changing): the cache first. Everything else: the cache at once,
// refreshed in the background.
const timeout = (ms) => new Promise((_, ko) => setTimeout(() => ko(new Error('timeout')), ms));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const put = (res) => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(C).then((c) => c.put(req, copy))); } return res; };
  if (req.mode === 'navigate') {
    // ?r= recipe links open the cached page too.
    e.respondWith(Promise.race([fetch(req.url, { cache: 'no-cache' }).then(put), timeout(4000)])
      .catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match('index.html')).then((m) => m || fetch(req))));
    return;
  }
  if (url.pathname.includes('/assets/') && !LANG.test(url.pathname)) {
    e.respondWith(caches.match(req).then((m) => m || fetch(req).then(put)));
    return;
  }
  e.respondWith(caches.match(req).then((m) => {
    const net = fetch(req).then(put);
    if (m) { e.waitUntil(net.catch(() => {})); return m; }
    return net;
  }));
});
