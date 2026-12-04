// the shipped page over http: the driftwood pictures load from img/wood and are what gets drawn
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const R = '/home/user/aquaplanner';
(async () => { const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); const file = f.endsWith('/') ? f + 'index.html' : f;
    fs.readFile(file, (e, d) => { if (e) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', file.endsWith('.webp') ? 'image/webp' : file.endsWith('.html') ? 'text/html' : file.endsWith('.svg') ? 'image/svg+xml' : 'application/octet-stream'); r.end(d); }); }).listen(0);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = [], got = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.url().includes('/img/wood/')) got.push(r.url().split('/').pop() + ':' + r.status()); });
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=ko`); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); document.querySelector('[data-start="fish"]')?.click(); });
  await p.waitForTimeout(300); await p.locator('#presetModal button:visible').filter({ hasText: /적용/ }).nth(7).click().catch(() => {}); await p.waitForTimeout(2500);
  console.log('version', await p.evaluate(() => document.body.innerText.match(/r1\d\d/)?.[0]), '| wood requests', got.join(' '), '| errors', errs.length);
  await (await p.$('#aquariumCanvas')).screenshot({ path: S + '/art2/http.png' }); await b.close(); srv.close(); })();
const S = process.argv[2];
