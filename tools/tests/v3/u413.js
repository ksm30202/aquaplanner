// new version while loading: old copy → swapped under the cover; newest → no wait, no notice; stubborn old copy → one try, then the notice; offline/slow answer → opens anyway
const { chromium } = require('playwright'), fs = require('fs'); const attach = require('./serve.js'); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'BAD  ') + m); }; const R = '/home/user/aquaplanner/', cur = JSON.parse(fs.readFileSync(R + 'version.json')).v, old = cur.replace(/r(\d+)$/, (_, n) => 'r' + (n - 1)), next = cur.replace(/r(\d+)$/, (_, n) => 'r' + (+n + 1));
(async () => { const b = await chromium.launch();
 const run = async (name, { html = () => cur, ver = cur, delay = 0, path = '/', tank = false, ctrl = true }, chk) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, locale: 'ko-KR', serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' }); await attach(c); let loads = 0;
  await c.route(u => u.hostname === 'sj.test' && (u.pathname === '/' || u.pathname === '/en/'), r => { loads++; const f = new URL(r.request().url()).pathname + 'index.html'; r.fulfill({ contentType: 'text/html', body: fs.readFileSync(R + f.slice(1), 'utf8').split(cur).join(html(loads)) }); });
  await c.route('**/app/error-guard.js*', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(R + 'app/error-guard.js', 'utf8').split(cur).join(/v=([^&]+)/.exec(r.request().url())[1]) }));
  await c.route('**/version.json*', async r => { if (delay < 0) return r.abort(); await new Promise(z => setTimeout(z, delay)); r.fulfill({ contentType: 'application/json', body: JSON.stringify({ v: ver }) }).catch(() => {}); });
  await c.addInitScript(([ctrl, tank]) => { const h = []; Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: ctrl ? {} : null, register: () => Promise.resolve({}), addEventListener: (t, f) => h.push(f) } }); window.__swap = () => h.forEach(f => f()); window.addEventListener('sj-ready', () => { window.__open = performance.now(); }); if (tank && !localStorage.getItem('aquarium_sim_save_v2')) localStorage.setItem('aquarium_sim_save_v2', tank); }, [ctrl, tank]);
  const p = await c.newPage(); p.on('pageerror', e => ok(false, name + ' ' + e.message)); await p.goto('https://sj.test' + path); await p.waitForTimeout(3600); await p.evaluate(() => window.__swap()); await p.waitForTimeout(700);
  const s = await p.evaluate(() => ({ v: window.APP_VERSION, bar: !!document.getElementById('updateBar'), toast: /업데이트됐어요|새로고침/.test(document.querySelector('.toast.show, #toast')?.textContent || ''), boot: document.documentElement.classList.contains('sj-boot'), open: Math.round(window.__open || 0), pieces: window.__SJ.state.plantItems.length, href: location.href.slice(0, 60) })); chk(Object.assign(s, { loads }), name); await c.close(); };
 const tank = await (async () => { const c = await b.newContext({ serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(2300); const r = await p.evaluate(async () => { const J = window.__SJ; J.applySetupPreset('beginner', true); return [JSON.stringify(J.setupData()), '#s=' + await J.encodeShare(J.buildSharePayload())]; }); await c.close(); return r; })(); const share = (/#.*/.exec(tank[1] || '') || [''])[0];
 const j = (s) => JSON.stringify(s);
 await Promise.all([
  run('newest already', { tank: tank[0] }, (s, n) => ok(s.loads === 1 && !s.bar && !s.toast && !s.boot && s.v === cur, n + ' ' + j(s))),
  run('old copy, tank kept', { html: k => k === 1 ? old : cur, tank: tank[0] }, (s, n) => ok(s.loads === 2 && s.v === cur && !s.bar && !s.boot && s.pieces > 5, n + ' ' + j(s))),
  run('old copy, first screen', { html: k => k === 1 ? old : cur }, (s, n) => ok(s.loads === 2 && s.v === cur && !s.bar && !s.boot, n + ' ' + j(s)))]);
 await Promise.all([
  run('stubborn old copy', { html: () => old, tank: tank[0] }, (s, n) => ok(s.loads === 2 && s.v === old && s.bar && !s.boot, n + ' ' + j(s))),
  run('answer never comes', { delay: 60000, tank: tank[0] }, (s, n) => ok(s.loads === 1 && !s.boot && s.open < 3500, n + ' ' + j(s))),
  run('no connection', { delay: -1, tank: tank[0] }, (s, n) => ok(s.loads === 1 && !s.boot && !s.bar, n + ' ' + j(s)))]);
 await Promise.all([
  run('version file older than page', { ver: old }, (s, n) => ok(s.loads === 1 && !s.boot && !s.bar, n + ' ' + j(s))),
  run('first visit ever', { ctrl: false, html: () => cur }, (s, n) => ok(s.loads === 1 && !s.boot && !s.bar, n + ' ' + j(s))),
  run('shared link, old copy ' + (share ? '' : '(no link!)'), { html: k => k === 1 ? old : cur, delay: 500, path: '/' + (share || '?go=fish') }, (s, n) => ok(s.loads === 2 && s.v === cur && (!share || s.pieces === 22), n + ' ' + j(s)))]);
 console.log(bad ? 'FAILED ' + bad : 'all ok'); await b.close(); process.exit(bad ? 1 : 0); })();
