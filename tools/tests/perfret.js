const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = process.argv[2], port = 8791;
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } let b = fs.readFileSync(f); const h = {}; if (/\.(html|js|json)$/.test(f)) { b = zlib.gzipSync(b); h['Content-Encoding'] = 'gzip'; h['Content-Type'] = f.endsWith('.html') ? 'text/html' : 'text/javascript'; } if (f.endsWith('.svg')) h['Content-Type'] = 'image/svg+xml'; r.writeHead(200, h); r.end(b); }).listen(port);
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 5'], deviceScaleFactor: 1 }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:${port}/?intro=0`); await pg.waitForTimeout(5500);
  await pg.evaluate(() => { const p = window.__PRE.find(x => x.id && /neon|community|beginner/i.test(x.id)) || window.__PRE[0]; window.__apply(p.id); });
  await pg.waitForTimeout(1500);
  const saved = await pg.evaluate(() => !!localStorage.getItem('aquarium_sim_save_v2'));
  if (!saved) await pg.evaluate(() => localStorage.setItem('aquarium_sim_save_v2', JSON.stringify(window.__bk())));
  console.log('saved', await pg.evaluate(() => !!localStorage.getItem('aquarium_sim_save_v2')));
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t0 = Date.now();
  pg.goto(`http://127.0.0.1:${port}/`).catch(() => {});
  const ts = [1000, 3000, 5000, 7000];
  for (const t of ts) { await pg.waitForTimeout(t - (Date.now() - t0)); await pg.screenshot({ path: `${process.argv[3]}/ret_${t}.png` }); }
  console.log('boot class left', await pg.evaluate(() => document.documentElement.className), 'errs', errs);
  await br.close(); srv.close();
})();
