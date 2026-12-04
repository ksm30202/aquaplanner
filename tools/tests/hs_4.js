// the shipped page (repo working tree = master) over http: version, the stone pictures it requests, and that all six load and decode
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const R = '/home/user/aquaplanner', S = process.argv[2];
(async () => { const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); const file = f.endsWith('/') ? f + 'index.html' : f;
    fs.readFile(file, (e, d) => { if (e) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', file.endsWith('.webp') ? 'image/webp' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream'); r.end(d); }); }).listen(0);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const errs = [], got = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (/\/img\/(stone|wood)\//.test(r.url())) got.push(r.url().split('/').slice(-2).join('/') + ':' + r.status()); });
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=ko`); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); document.querySelector('[data-start="fish"]')?.click(); }); await p.waitForTimeout(300);
  await p.locator('#presetModal button:visible').filter({ hasText: /적용/ }).nth(4).click().catch(e => console.log('preset click failed')); await p.waitForTimeout(2500);
  const six = await p.evaluate(async () => { const out = []; for (const id of ['st_seiryu', 'st_ohko', 'st_lava', 'st_unam', 'st_mountain', 'st_white']) { const im = new Image(); im.src = `img/stone/${id}.webp`; try { await im.decode(); out.push(`${id} ${im.naturalWidth}x${im.naturalHeight}`); } catch (e) { out.push(`${id} FAILED`); } } return out; });
  const gone = await p.evaluate(async () => { const out = []; for (const f of ['st_river', 'st_slate', 'dc_shrimp_tube', 'dc_pleco_cave']) out.push(f + ':' + (await fetch(`img/stone/${f}.webp`)).status); return out; });
  console.log('version', await p.evaluate(() => window.APP_VERSION)); console.log('requested by the page:', got.join(' ')); console.log('six pictures:', six.join(' | ')); console.log('not shipped (expect 404):', gone.join(' ')); console.log('script errors:', errs.length, errs.join(' | '));
  await (await p.$('#aquariumCanvas')).screenshot({ path: S + '/art3/http_r124_4.png' }); await b.close(); srv.close(); })();
