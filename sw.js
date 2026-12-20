// sw.js — Lightweight offline-ready Service Worker for Sujoda (sujoda.kr)
const CACHE = 'sujoda-2026.12.02-r324';
const V = CACHE.slice(7);
const SHELL = [
  '/', '/index.html', '/en/', '/en/index.html', '/ja/', '/ja/index.html',
  '/guide.html', '/en/guide.html', '/ja/guide.html',
  '/articles.html', '/en/articles.html', '/ja/articles.html',
  '/manifest.webmanifest', '/en/manifest.webmanifest', '/ja/manifest.webmanifest', '/units.js',
  '/img/logo.svg', '/img/favicon-48.png', '/img/icon-192.png',
  `/app/styles.css?v=${V}`, `/app/page.css?v=${V}`, `/app/page.js?v=${V}`,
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
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sujoda-') && k !== CACHE).map(k => caches.delete(k))))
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
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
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

  // Same-origin static assets (app/*, img/*, units.js, manifests): stale-while-revalidate
  if (url.pathname.startsWith('/app/') || url.pathname.startsWith('/img/') || url.pathname === '/units.js' || url.pathname.endsWith('/manifest.webmanifest')) {
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit || new Response('', { status: 503 }));
        if (hit && typeof e.waitUntil === 'function') e.waitUntil(net);
        return hit || net;
      })
    );
  }
});
