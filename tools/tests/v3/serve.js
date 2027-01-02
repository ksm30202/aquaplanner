// serve the repo to Playwright at http://sj.test/ without a real server (pages use <base href="/">)
const fs = require('fs'), path = require('path');
const ROOT = process.env.SJ_ROOT || '/home/user/aquaplanner';
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', xml: 'application/xml', txt: 'text/plain', woff2: 'font/woff2' };
module.exports = async function attach(ctx) {
  // SJ_ENV=old: an older phone browser (Safari 15.0, Chrome 90): newer functions are gone before anything loads
  if (process.env.SJ_ENV === 'old') await ctx.addInitScript(() => { const del = (o, k) => { try { delete o[k]; } catch {} }; const TA = Object.getPrototypeOf(Int8Array); for (const A of [Array, TA]) for (const k of ['findLast', 'findLastIndex', 'toSorted', 'toReversed', 'toSpliced', 'with', 'at']) del(A.prototype, k); del(String.prototype, 'at'); del(Object, 'hasOwn'); del(Object, 'groupBy'); del(Promise, 'withResolvers'); for (const k of ['structuredClone', 'requestIdleCallback', 'cancelIdleCallback', 'OffscreenCanvas', 'CompressionStream', 'DecompressionStream', 'scheduler', 'CSSContainerRule']) del(window, k); for (const k of ['roundRect', 'filter', 'reset', 'createConicGradient', 'letterSpacing']) del(CanvasRenderingContext2D.prototype, k); del(Path2D.prototype, 'roundRect'); for (const k of ['checkVisibility', 'replaceChildren']) del(Element.prototype, k); del(HTMLElement.prototype, 'inert'); del(HTMLElement.prototype, 'showPopover'); del(Navigator.prototype, 'userAgentData'); del(Navigator.prototype, 'deviceMemory'); del(Navigator.prototype, 'vibrate'); del(Navigator.prototype, 'share'); del(Navigator.prototype, 'canShare'); del(Navigator.prototype, 'wakeLock'); del(Crypto.prototype, 'randomUUID'); if (window.AbortSignal) { del(AbortSignal, 'timeout'); del(AbortSignal, 'any'); } del(HTMLCanvasElement.prototype, 'fetchPriority'); });
  // r469: home opens in the simple view. The older checks were written for the full home, so they run with "all features" chosen; SJ_HOME=simple (set by the simple-home checks) leaves it as a visitor finds it
  // r472: the simple home is the default. The older checks were written for the all-on-one-screen home, so they run with that chosen; SJ_HOME=simple leaves the home as a visitor finds it.
  if (process.env.SJ_HOME !== 'simple') await ctx.addInitScript(() => { try { if (location.hostname === 'sj.test' && !localStorage.getItem('aq_home')) localStorage.setItem('aq_home', 'full'); } catch (_) {} });
  // the first-time tours are away unless a check asks for them (SJ_TOUR=1)
  if (process.env.SJ_TOUR !== '1') await ctx.addInitScript(() => { try { if (location.hostname === 'sj.test') for (const k of ['done', 'sim', 'shop', 'more', 'prep', 'find', 'save', 'preset', 'list', 'tools', 'findm', 'slots', 'share', 'full', 'v3', 'tab_tank', 'tab_substrate', 'tab_gear', 'tab_layout', 'tab_fish']) localStorage.setItem('aq_tour_' + k, '1'); } catch (_) {} });
  // r600: the app draws lighter when the browser has no graphics acceleration, as here. The 3D checks look at the full view: the name is hidden unless SJ_SOFT=1
  if (process.env.SJ_SOFT !== '1') await ctx.addInitScript(() => { const P = window.WebGL2RenderingContext?.prototype; if (!P) return; const g = P.getParameter; P.getParameter = function (k) { return k === 37446 ? 'GPU' : g.call(this, k); }; });
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'sj.test') return route.fulfill({ status: 204, body: '' });   // ads, analytics, fonts: offline
    let f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT)) return route.fulfill({ status: 403, body: '' });
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    if (process.env.SJ_ENV === 'old' && f.endsWith('.css')) return route.fulfill({ status: 200, contentType: 'text/css', body: oldCss(fs.readFileSync(f, 'utf8')) });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
};

// what an older browser keeps of a style sheet: no :has() rules, no declarations with dvh/svh/color-mix
function oldCss(c) { c = c.replace(/\/\*[\s\S]*?\*\//g, ''); return c.replace(/([^{};]+)\{([^{}]*)\}/g, (m, s, d) => (/:has\(/.test(s) ? '' : s + '{' + d.split(';').filter(x => !/[\d.)](dvh|svh|lvh)|\dd?vh\b.*dvh|color-mix/.test(x)).join(';') + '}')); }
