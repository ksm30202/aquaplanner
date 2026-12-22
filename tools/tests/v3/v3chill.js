// chiller hoses in 3D, and floating turtle gear: wide shots → ux/chill_*.png
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const [name, pr, fn] of [['a', 'w_japan', () => { window.__SJ.state.coolerId = 'chiller_comp'; }], ['b', 't_beginner', () => { const S = window.__SJ.state; S.hardscapeItems.push({ uid: 'hsx1', id: 'tt_float_dock', size: 'M', nx: 0.3, ny: 0.15 }, { uid: 'hsx2', id: 'tt_cork', size: 'M', nx: 0.6, ny: 0.15 }); }]]) {
    await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400); await p.evaluate(fn); await p.evaluate(() => window.__SJ.recalcAndRenderAll && window.__SJ.recalcAndRenderAll()); await p.waitForTimeout(500);
    await p.screenshot({ path: `ux/chill_${name}_2d.png` });
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3500);
    console.log(name, JSON.stringify((await p.evaluate(() => window.__SJ._view3d.stats())).gear)); await p.screenshot({ path: `ux/chill_${name}.png` }); await p.click('.v3-close'); await p.waitForTimeout(300); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
