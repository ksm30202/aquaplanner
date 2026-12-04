// CPU profile of drawing the 60-animal tank (same scene as swim W9): self time per function
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
  const p = await c.newPage();
  await p.goto('file://' + out + '/site3/index.html?lang=ko');
  await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); });
  await p.evaluate(async () => { const ids = SPECIES.filter(s => s.shape).map(s => s.id).slice(0, 60); __S.stockCounts = {}; ids.forEach(id => __S.stockCounts[id] = 1); __S.fishAge = {}; __R(); await new Promise(r => setTimeout(r, 1500)); for (let i = 0; i < 5; i++) __scene(); });
  const cdp = await c.newCDPSession(p);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('Profiler.start');
  const ms = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 60; i++) __scene(); return (performance.now() - t0) / 60; });
  const { profile } = await cdp.send('Profiler.stop');
  console.log('ms/frame', ms.toFixed(2));
  const self = new Map(), dt = profile.timeDeltas, byId = new Map(profile.nodes.map(n => [n.id, n]));
  profile.samples.forEach((id, i) => { const n = byId.get(id), k = `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + (dt[i] || 0)); });
  { const par = new Map(); profile.nodes.forEach(n => (n.children || []).forEach(ch => par.set(ch, n)));
    const by = new Map();
    profile.samples.forEach((id, i) => { const n = byId.get(id); if (n.callFrame.functionName !== 'drawImage') return; const q = par.get(id), g = q && par.get(q.id); const k = `${q ? q.callFrame.functionName + ':' + (q.callFrame.lineNumber + 1) : '?'} < ${g ? g.callFrame.functionName + ':' + (g.callFrame.lineNumber + 1) : '?'}`; by.set(k, (by.get(k) || 0) + (dt[i] || 0)); });
    console.log('drawImage by caller:'); [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([k, v]) => console.log((v / 60000).toFixed(2).padStart(6), 'ms/frame', k)); }
  const tot = [...self.values()].reduce((a, b) => a + b, 0);
  [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 22).forEach(([k, v]) => console.log((v / 60000).toFixed(2).padStart(6), 'ms/frame', (v / tot * 100).toFixed(1).padStart(5) + '%', k));
  await b.close();
})();
