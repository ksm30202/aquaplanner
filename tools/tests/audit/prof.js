const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true }); const p = await c.newPage();
  const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 200 }); await s.send('Profiler.start');
  await p.goto('http://localhost:8766/' + (process.argv[2] || ''), { waitUntil: 'load' }); await p.waitForTimeout(6000);
  const { profile } = await s.send('Profiler.stop');
  const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])); const dt = profile.timeDeltas; const cnt = new Map();
  profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
  for (const [id, t] of cnt) { const n = byId.get(id); const k = (n.callFrame.functionName || '(anon)') + ':' + n.callFrame.lineNumber; self.set(k, (self.get(k) || 0) + t); }
  // inclusive time per function
  const parent = new Map(); profile.nodes.forEach(n => (n.children || []).forEach(ch => parent.set(ch, n.id)));
  const incl = new Map(); for (const [id, t] of cnt) { const seen = new Set(); let x = id; while (x) { const n = byId.get(x); const k = (n.callFrame.functionName || '(anon)') + ':' + n.callFrame.lineNumber; if (!seen.has(k)) { incl.set(k, (incl.get(k) || 0) + t); seen.add(k); } x = parent.get(x); } }
  const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => `${(v / 1000).toFixed(0).padStart(6)}ms ${k}`).join('\n');
  console.log('SELF\n' + top(self) + '\nINCLUSIVE\n' + top(incl)); await b.close(); })();
