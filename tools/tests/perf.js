const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = process.argv[2], port = 8765 + (+process.argv[3] || 0);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); const t = types[path.extname(f)] || 'application/octet-stream';
  const h = { 'Content-Type': t };
  if (/html|javascript|json|css|svg/.test(t)) { b = zlib.gzipSync(b); h['Content-Encoding'] = 'gzip'; }
  r.writeHead(200, h); r.end(b);
}).listen(port);
(async () => {
  const br = await chromium.launch();
  const runs = [];
  for (const mode of ['first', 'returning']) for (let k = 0; k < 3; k++) {
    const ctx = await br.newContext({ ...devices['Pixel 5'] });
    const pg = await ctx.newPage();
    const cdp = await ctx.newCDPSession(pg);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    if (mode === 'returning') { await pg.goto(`http://127.0.0.1:${port}/`); await pg.waitForTimeout(3000); }
    await pg.addInitScript(() => {
      window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true });
      window.__lcp = 0; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lcp = e.startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    const t0 = Date.now();
    await pg.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
    await pg.waitForTimeout(6000);
    const m = await pg.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const fcp = (performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime;
      const lt = window.__lt; const tbt = lt.reduce((a, [s, d]) => a + Math.max(0, d - 50), 0);
      return { resp: Math.round(n.responseEnd), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), fcp: Math.round(fcp), lcp: Math.round(window.__lcp), longest: Math.round(Math.max(0, ...lt.map(x => x[1]))), tbt: Math.round(tbt), nlong: lt.length, jsHeapMB: +(performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0).toFixed(1) };
    });
    // steady-state frame cost
    const fr = await pg.evaluate(() => new Promise(res => { const ts = []; let n = 0; const f = t => { ts.push(t); if (++n < 120) requestAnimationFrame(f); else { const d = ts.slice(1).map((x, i) => x - ts[i]); d.sort((a, b) => a - b); res({ fpsMed: +(1000 / d[d.length >> 1]).toFixed(1), p95ms: +d[Math.floor(d.length * .95)].toFixed(1) }); } }; requestAnimationFrame(f); }));
    runs.push({ mode, ...m, ...fr });
    await ctx.close();
  }
  console.table(runs);
  await br.close(); srv.close();
})();
