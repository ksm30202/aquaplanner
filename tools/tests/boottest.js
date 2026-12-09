// r233: start-up — the page stays hidden (spinner) until the first tank frame, the intro waits for the app, and a failed start never leaves it hidden
const { chromium, devices } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib');
const S = process.argv[2], ROOT = path.join(S, 'site3');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    const h = { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.svg') ? 'image/svg+xml' : f.endsWith('.json') ? 'application/json' : 'application/octet-stream' };
    if (/\.(html|js)$/.test(f)) { d = zlib.gzipSync(d); h['Content-Encoding'] = 'gzip'; }
    r.writeHead(200, h); r.end(d); }); });
const shown = (p) => p.evaluate(() => {
  const vis = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).visibility === 'visible'; };
  const sp = document.getElementById('introSplash');
  return { boot: document.documentElement.classList.contains('sj-boot'), header: vis('.top-header-shell'), split: vis('.app-split'), footer: vis('.app-footer'),
    spinner: getComputedStyle(document.body, '::before').content !== 'none', splash: !!sp && !sp.hidden && !sp.classList.contains('out'), tank: (() => { const c = document.querySelector('canvas'); return !!c && c.width > 0; })() };
});
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  const ctxFor = async (opt = {}) => { const c = await b.newContext({ ...devices['Pixel 5'], deviceScaleFactor: 1 }); await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
    if (opt.introSeen) await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
    if (opt.save) await c.addInitScript((s) => localStorage.setItem('aquarium_sim_save_v2', s), opt.save);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); return { c, p, errs }; };
  const slow = async (c, p) => { const cdp = await c.newCDPSession(p); await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); };

  // 1. fast load, no intro: shown right after start-up, nothing left hidden
  let { c, p, errs } = await ctxFor({ introSeen: true });
  await p.goto(base + '/index.html?lang=en'); await p.waitForTimeout(400);
  let s = await shown(p);
  ok(!s.boot && s.header && s.split && s.footer && !s.spinner, 'fast load: page shown, spinner gone ' + JSON.stringify(s));
  ok(errs.length === 0, 'fast load: no errors ' + errs.join(';'));
  // a saved setup (from that same visit) for the next checks
  await p.evaluate(() => window.__apply(window.__PRE[0].id)); await p.waitForTimeout(300);
  const save = await p.evaluate(() => JSON.stringify(window.__bk()));
  await c.close();

  // 2. slow phone connection, first visit: the intro stays until the app is ready, and the page under it is never half-built
  ({ c, p, errs } = await ctxFor()); await slow(c, p);
  const t0 = Date.now(); p.goto(base + '/index.html?lang=en').catch(() => {});
  const seen = []; let readyAt = 0, splashGoneAt = 0, halfSeen = false;
  while (Date.now() - t0 < 16000) {
    await p.waitForTimeout(150); let x; try { x = await shown(p); } catch (_) { continue; }
    seen.push(x);
    if (!x.boot && !readyAt) readyAt = Date.now() - t0;
    if (!x.splash && !splashGoneAt && seen.some(y => y.splash)) splashGoneAt = Date.now() - t0;
    if (!x.splash && x.boot && (x.header || x.split)) halfSeen = true;
    if (readyAt && splashGoneAt) break;
  }
  ok(seen.some(y => y.splash && y.boot), 'slow first visit: intro shows while the app is still loading');
  ok(readyAt > 4300, 'slow first visit: the app takes longer than the intro here (' + readyAt + 'ms), so the wait is tested');
  ok(splashGoneAt >= readyAt, 'slow first visit: intro ends only once the app is ready (' + splashGoneAt + ' >= ' + readyAt + ')');
  ok(!halfSeen, 'slow first visit: no half-built page between the intro and the app');
  s = await shown(p); ok(!s.boot && s.header && s.split && s.tank, 'slow first visit: finished page shown ' + JSON.stringify(s));
  ok(await p.evaluate(() => document.getElementById('txtBrandName').textContent === 'Sujoda'), 'slow first visit: shown already in English');
  ok(errs.length === 0, 'slow first visit: no errors ' + errs.join(';'));
  await c.close();

  // 3. slow connection, returning with a saved tank (no intro): a spinner, then the whole page at once, in the same place
  ({ c, p, errs } = await ctxFor({ save })); await slow(c, p);
  const t1 = Date.now(); p.goto(base + '/index.html?lang=en').catch(() => {});
  let spinSeen = false, partSeen = false, rAt = 0;
  while (Date.now() - t1 < 16000) {
    await p.waitForTimeout(150); let x; try { x = await shown(p); } catch (_) { continue; }
    if (x.splash) partSeen = true;   // the intro must not play for a set-up tank
    if (x.boot && x.spinner && !x.header && !x.split) spinSeen = true;
    if (x.boot && (x.header || x.split || x.footer)) partSeen = true;
    if (!x.boot) { rAt = Date.now() - t1; break; }
  }
  ok(spinSeen, 'returning: spinner while loading'); ok(!partSeen, 'returning: no intro, nothing half-built shown'); ok(rAt > 0, 'returning: shown in the end (' + rAt + 'ms)');
  const topA = await p.evaluate(() => document.querySelector('canvas').getBoundingClientRect().top); await p.waitForTimeout(800);
  const topB = await p.evaluate(() => document.querySelector('canvas').getBoundingClientRect().top);
  ok(Math.abs(topA - topB) < 1, 'returning: tank does not move once shown (' + topA + ' → ' + topB + ')');
  ok(await p.evaluate(() => (window.__S.stockCounts && Object.values(window.__S.stockCounts).some(v => v > 0)) || (window.__S.hardscapeItems || []).length > 0), 'returning: saved tank restored');
  ok(errs.length === 0, 'returning: no errors ' + errs.join(';'));
  await c.close();

  // 4. intro with a fast connection still ends on its own time (~2.6s since r239), not later
  ({ c, p, errs } = await ctxFor());
  const t2 = Date.now(); await p.goto(base + '/index.html?lang=en'); let gone = 0;
  while (Date.now() - t2 < 9000) { await p.waitForTimeout(100); const x = await shown(p); if (!x.splash) { gone = Date.now() - t2; break; } }
  ok(gone > 2400 && gone < 3900, 'fast first visit: intro ends at its usual time (' + gone + 'ms)');
  await c.close();

  // 5. a start-up that fails part way never leaves the page hidden
  ({ c, p, errs } = await ctxFor({ introSeen: true }));
  await p.route(/\/index\.html/, async r => { const res = await r.fetch(); let body = await res.text(); body = body.replace('bindShare(); bindList();', "throw new Error('boot-fail-test');"); r.fulfill({ response: res, body, headers: { ...res.headers(), 'content-encoding': '' } }); });
  await p.goto(base + '/index.html?lang=en'); await p.waitForTimeout(1500);
  s = await shown(p); ok(s.boot, 'failed start: still hidden right after (' + JSON.stringify(s) + ')');
  await p.waitForTimeout(3500);
  s = await shown(p); ok(!s.boot && s.header && s.split, 'failed start: shown after the safety wait ' + JSON.stringify(s));
  ok(errs.some(e => /boot-fail-test/.test(e)), 'failed start: the error itself still surfaces');
  ok(await p.evaluate(() => document.getElementById('toast').classList.contains('show')), 'failed start: the calm notice is visible (not hidden with the page)');
  await c.close();

  // 6. no JavaScript (crawlers without JS): nothing is hidden
  c = await b.newContext({ javaScriptEnabled: false }); p = await c.newPage(); await p.goto(base + '/index.html');
  ok(await p.evaluate(() => 1).catch(() => true), 'no-js context opened');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  ok(!/<html[^>]*class="[^"]*sj-boot/.test(html), 'sj-boot is only ever added by script');
  await c.close();

  console.log(`boottest pass=${pass} fail=${fail}`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
