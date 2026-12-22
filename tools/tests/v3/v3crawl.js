// bottom-dwelling fish: do they weave and turn, or slide on a line? plus how many plants and fish feel a current
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'b_rapids,n_stream,intermediate_angel').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => { const out = []; for (let i = 0; i < 48; i++) { await new Promise(r => setTimeout(r, 250)); out.push(window.__SJ._view3d.fishDbg().filter(f => f.habit && !f.own)); } return { out, st: window.__SJ._view3d.stats(), edge: window.__SJ._view3d.edgeCheck() }; });
    const n = r.out[0].length; let zr = 0, yr = 0, under = 0, moved = 0;
    for (let k = 0; k < n; k++) { const zs = r.out.map(o => o[k]?.z).filter(Number.isFinite), ys = r.out.map(o => o[k]?.yaw).filter(Number.isFinite), xs = r.out.map(o => o[k]?.x).filter(Number.isFinite);
      zr += Math.max(...zs) - Math.min(...zs); const cs = ys.map(Math.cos); yr += new Set(ys.map(v => Math.round(v * 4))).size; if (Math.max(...xs) - Math.min(...xs) > 2) moved++;
      under += r.out.filter(o => o[k] && o[k].belly < -0.8).length; }
    console.log(pr, 'bottom fish', n, 'moved', moved, 'avg depth range cm', (zr / Math.max(1, n)).toFixed(1), 'avg distinct headings', (yr / Math.max(1, n)).toFixed(1), 'under', under, 'flowPlants', r.st.flowPlants, 'flowFish', r.st.flowFish, 'edge', JSON.stringify(r.edge).slice(0, 30));
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
