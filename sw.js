// sw.js — Lightweight offline-ready Service Worker for Sujoda (sujoda.kr)
const CACHE = 'sujoda-2026.12.02-r453';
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

// a page never opened before cannot be shown offline: say so, rather than show the simulator under its address
function offlinePage(path) {
  const l = path.startsWith('/en/') ? 'en' : (path.startsWith('/ja/') ? 'ja' : 'ko'), home = l === 'ko' ? '/' : `/${l}/`;
  const [t, d, again, go] = {
    ko: ['인터넷에 연결되면 볼 수 있어요', '이 페이지는 아직 연 적이 없어 저장된 내용이 없어요. 시뮬레이터는 인터넷 없이도 쓸 수 있어요.', '다시 시도', '시뮬레이터로'],
    en: ['This page needs a connection', 'You have not opened it before, so nothing is saved yet. The simulator works offline.', 'Try again', 'Open the simulator'],
    ja: ['インターネットにつながると見られます', 'まだ開いたことがないページのため、保存された内容がありません。シミュレーターはオフラインでも使えます。', '再試行', 'シミュレーターへ']
  }[l];
  return new Response(`<!DOCTYPE html><html lang="${l}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t}</title><style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;text-align:center;font-family:system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;background:#f4f7fb;color:#0f172a}p{max-width:22em;line-height:1.6;color:#475569}h1{font-size:21px}a,button{display:inline-block;font:inherit;font-weight:700;color:#fff;background:#0e7490;border:0;border-radius:12px;padding:11px 16px;margin:4px;text-decoration:none;cursor:pointer}a{background:#0f766e}@media(prefers-color-scheme:dark){body{background:#040914;color:#e2e8f0}p{color:#94a3b8}}</style></head><body><main><div style="font-size:52px">📡</div><h1>${t}</h1><p>${d}</p><button onclick="location.reload()">${again}</button><a href="${home}">${go}</a></main><script>let going=false;addEventListener('beforeunload',()=>{going=true});addEventListener('online',()=>setTimeout(()=>{if(navigator.onLine&&!going)location.reload()},1000))</script></body></html>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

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

  // HTML: network-first (the simulator's own page apart, see below), offline falls back to localized shell
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    const locFallback = url.pathname.startsWith('/en/') || url.pathname === '/en'
      ? '/en/'
      : (url.pathname.startsWith('/ja/') || url.pathname === '/ja' ? '/ja/' : '/index.html');
    const net = fetch(req).then(async res => {
      if (res && res.ok && !res.redirected && res.type === 'basic') {
        const copy = res.clone(), put = caches.open(CACHE).then(c => c.put(url.pathname, copy)).catch(() => {});
        try { e.waitUntil(put); } catch (_) {}
      }
      return res;
    });
    // the simulator itself opens from the saved copy at once: a phone keeps an installed app's white start screen up until the page is drawn.
    // The page asks for the newest release under its own cover and reloads if this copy is old; a reload always goes to the network.
    const quick = req.mode === 'navigate' && (req.cache || 'default') === 'default' && /^\/((en|ja)\/)?$/.test(url.pathname);
    if (quick) e.waitUntil(net.catch(() => {}));
    e.respondWith((quick ? caches.open(CACHE).then(c => c.match(url.pathname)).catch(() => null) : Promise.resolve(null)).then(saved => saved || net).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then(hit => hit || (/^\/((en|ja)\/?)?(index\.html)?$/.test(url.pathname) ? caches.match(locFallback).then(h => h || caches.match('/index.html')) : null))
          .then(hit => hit || offlinePage(url.pathname))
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
