const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = process.argv[2], port = 8790;
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } let b = fs.readFileSync(f); const h = {}; if (/\.(html|js|json)$/.test(f)) { b = zlib.gzipSync(b); h['Content-Encoding'] = 'gzip'; h['Content-Type'] = f.endsWith('.html') ? 'text/html' : 'text/javascript'; } if (f.endsWith('.svg')) h['Content-Type'] = 'image/svg+xml'; r.writeHead(200, h); r.end(b); }).listen(port);
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ ...devices['Pixel 5'], deviceScaleFactor: 1 }); const pg = await ctx.newPage();
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  pg.goto(`http://127.0.0.1:${port}/`).catch(() => {});
  for (const t of [1000, 3000, 5000, 7000]) { await pg.waitForTimeout(t === 1000 ? 1000 : 2000); await pg.screenshot({ path: `${process.argv[3]}/load_${t}.png` }); }
  await br.close(); srv.close();
})();
