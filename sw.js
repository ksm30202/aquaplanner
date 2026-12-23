// sw.js — Lightweight offline-ready Service Worker for Sujoda (sujoda.kr)
const CACHE = 'sujoda-2026.12.02-r382';
const IMG_CACHE = 'sujoda-img-v1';
const V = CACHE.slice(7);
const SHELL = [
  '/', '/index.html', '/en/', '/ja/',
  '/manifest.webmanifest', '/en/manifest.webmanifest', '/ja/manifest.webmanifest', '/units.js',
  '/img/logo.svg', '/img/favicon-32.png', '/img/icon-192.png',
  `/app/styles.css?v=${V}`, `/app/page.css?v=${V}`, `/app/page.js?v=${V}`, `/app/data/guide-real-map.js?v=${V}`,
  `/app/error-guard.js?v=${V}`, `/app/namespace.js?v=${V}`,
  `/app/data/i18n.js?v=${V}`, `/app/data/equipment.js?v=${V}`, `/app/data/life.js?v=${V}`,
  `/app/data/presets.js?v=${V}`, `/app/data/coupang.js?v=${V}`,
  `/app/engine/ecosystem.js?v=${V}`, `/app/engine/simulation.js?v=${V}`,
  `/app/render/artwork.js?v=${V}`, `/app/render/tank.js?v=${V}`,
  `/app/features/presets.js?v=${V}`, `/app/features/photo.js?v=${V}`, `/app/features/tools.js?v=${V}`,
  `/app/features/find.js?v=${V}`, `/app/features/care.js?v=${V}`, `/app/features/slots.js?v=${V}`,
  `/app/features/share-buy.js?v=${V}`, `/app/features/ui.js?v=${V}`
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(async c => {
        await Promise.all(SHELL.map(u => c.add(u).catch(() => {})));
        // parts loaded only when used (the 3D view): whoever has them from the last version gets the new ones too, so they still open offline
        const have = new Set(SHELL.map(u => u.split('?')[0]));
        for (const k of await caches.keys()) {
          if (!k.startsWith('sujoda-') || k === CACHE || k === IMG_CACHE) continue;
          const more = (await (await caches.open(k)).keys()).map(r => new URL(r.url)).filter(u => u.pathname.startsWith('/app/') && !have.has(u.pathname));
          await Promise.all(more.map(u => { have.add(u.pathname); return c.add(u.pathname + (u.search ? `?v=${V}` : '')).catch(() => {}); }));
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sujoda-') && k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // never intercept AdSense, analytics, or external affiliate links

  // HTML navigations: network-first so fresh deploys appear immediately, offline falls back to localized shell
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    const locFallback = url.pathname.startsWith('/en/') || url.pathname === '/en'
      ? '/en/'
      : (url.pathname.startsWith('/ja/') || url.pathname === '/ja' ? '/ja/' : '/index.html');
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok && !res.redirected && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(url.pathname, copy)).catch(() => {});
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match(locFallback) || caches.match('/index.html'))
          .then(hit => hit || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))
      )
    );
    return;
  }

  // Same-origin static assets (app/*, img/*, units.js, manifests): stale-while-revalidate (images live in persistent IMG_CACHE)
  if (url.pathname.startsWith('/app/') || url.pathname.startsWith('/img/') || url.pathname === '/units.js' || url.pathname.endsWith('/manifest.webmanifest')) {
    const targetCache = url.pathname.startsWith('/img/') ? IMG_CACHE : CACHE;
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok && !res.redirected && res.type === 'basic') {
            const copy = res.clone();
            caches.open(targetCache).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit || new Response('', { status: 503 }));
        if (hit && typeof e.waitUntil === 'function') e.waitUntil(net);
        return hit || net;
      })
    );
  }
});
