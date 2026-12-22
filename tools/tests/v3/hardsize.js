// stones and wood: size the planner draws (cm) against the size the 3D piece ends up (cm): node hardsize.js <presets>
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1500); const seen = {};
  for (const pr of process.argv[2].split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(500);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
    const d = await p.evaluate(() => { const SJ = window.__SJ, hs = SJ.state.hardscapeItems; return SJ._view3d.dbg().filter(c => c.solid).map((c, i) => { const h = hs[i] || {}, cm = SJ.getItemCm ? SJ.getItemCm(h.id, h.size) : {}; return [c.id, h.id, h.size, Math.round(cm.w), Math.round(cm.h), Math.round(c.max[0] - c.min[0]), Math.round(c.max[1] - c.min[1]), Math.round(c.max[2] - c.min[2])]; }); });
    for (const r of d) { const k = r[0] + r[2]; if (!seen[k]) { seen[k] = 1; console.log(pr, r.join(' ')); } }
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  await b.close(); })();
