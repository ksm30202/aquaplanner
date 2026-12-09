// frame cost of the opening tank on a 4x-slowed phone: as shipped, and with natural-view pieces switched off
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const mode of ['ship', 'nofilter', 'noflush']) {
    const c = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }); const p = await c.newPage();
    const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    if (mode !== 'ship') await p.route('**/index.html', async r => { const res = await r.fetch(); let t = await res.text();
      if (mode === 'nofilter') t = t.replace("if (NV.q && isLit && NV_RICH_OK) mainCtx.filter = NV_RICH;", '');
      if (mode === 'noflush') t = t.replace("const nvFlush = () => {   //", "const nvFlush = () => { nvLayer = null; nvZone = null; return;   //");
      r.fulfill({ response: res, body: t }); });
    await p.goto('http://localhost:8766/index.html', { waitUntil: 'load' }); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => new Promise(res => { const ts = []; let last = performance.now(); const f = (t) => { ts.push(t - last); last = t; if (ts.length < 40) requestAnimationFrame(f); else res(ts); }; requestAnimationFrame(f); }));
    r.sort((a, b) => a - b); const q = await p.evaluate(() => typeof NV !== 'undefined' ? NV.q : '?');
    console.log(mode, 'median frame', r[20].toFixed(0) + 'ms', 'p90', r[36].toFixed(0) + 'ms', 'NV.q', q); await c.close(); }
  await b.close(); })();
