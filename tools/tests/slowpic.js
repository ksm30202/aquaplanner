// a picture piece while its picture is still downloading: plain silhouette (not the old drawing), then the picture
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const ROOT = '/home/user/aquaplanner', S = process.argv[2];
(async () => { const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); const f = u === '/' ? S + '/slowroot/index.html' : path.join(ROOT, u);
    const send = () => fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200); r.end(d); } }); if (/img\/(stone|wood)\//.test(u)) setTimeout(send, 3000); else send(); });
  await new Promise(k => srv.listen(0, k)); const B = 'http://127.0.0.1:' + srv.address().port; const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 }); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await c.route(u => !u.href.startsWith(B), r => r.fulfill({ status: 204, body: '' })); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '/?lang=ko'); await p.waitForTimeout(500);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __S.tankPresetId = 'tank60'; __S.hardscapeItems = [{ uid: 'h1', id: 'st_seiryu', nx: 0.25, ny: 0.5, size: 'L' }, { uid: 'h2', id: 'dw_root', nx: 0.55, ny: 0.5, size: 'L' }, { uid: 'h3', id: 'st_river', nx: 0.85, ny: 0.5, size: 'L' }]; __S.plantItems = []; __S.stockCounts = {}; __R(); });
  await p.waitForTimeout(700); const box = await p.locator('#aquariumCanvas').boundingBox();
  await p.screenshot({ path: S + '/art3/load_pending.png', clip: box });
  const pend = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /img\/(stone|wood)\//.test(e.name)).length);
  await p.waitForTimeout(7800); await p.screenshot({ path: S + '/art3/load_done.png', clip: box });
  const done = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /img\/(stone|wood)\//.test(e.name)).length);
  console.log('finished downloads at first shot', pend, 'at second', done, 'errors', errs.join('|') || 'none'); await b.close(); srv.close(); })();
