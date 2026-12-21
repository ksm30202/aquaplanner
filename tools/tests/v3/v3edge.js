// drag every movable piece hard into each corner; report anything whose bounds leave the glass
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^edge/.test(m.text())) console.log(m.text()); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of (process.argv[2] || 'intermediate,b_amazon,t_beginner,n_stream').split(',')) {
    await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(500);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 30000 }); await p.waitForTimeout(2500);
    const out = await p.evaluate(() => window.__SJ._view3d.edgeCheck());
    console.log(pr, JSON.stringify(out));
    if (pr === 'intermediate') await p.screenshot({ path: 'ux/edge.png' });
    await p.click('.v3-close'); await p.waitForTimeout(300);
  }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
