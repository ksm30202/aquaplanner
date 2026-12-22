const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 400, height: 700 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500);
  for (const pr of (process.argv[2] || 'b_rapids').split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
  await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => { const acc = {}; for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 300)); const es = window.__SJ.state.entities; window.__SJ._view3d.fishDbg().forEach((f, k) => { if (!f.habit) return; const e = es[k]; const a = acc[f.id + '|' + f.habit + '|' + (e && e.surface)] = acc[f.id + '|' + f.habit + '|' + (e && e.surface)] || { n: 0, min: 9, max: -9 }; a.n++; a.min = Math.min(a.min, f.belly); a.max = Math.max(a.max, f.belly); }); } return acc; });
  console.log(pr, JSON.stringify(r).replace(/(\.\d\d)\d+/g, '$1'));
  await p.click('.v3-close'); await p.waitForTimeout(250); }
  await b.close(); })();
