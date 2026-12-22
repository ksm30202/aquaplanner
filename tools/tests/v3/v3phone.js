// the 3D view as it first opens on a phone (portrait) and on a wide screen: node v3phone.js <presets> ; env TAG, WIDE=1
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter,beginner,intermediate,n_pond').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: process.env.WIDE ? { width: 900, height: 560 } : { width: 400, height: 760 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(4000);
    await p.screenshot({ path: `ux/${process.env.TAG || 'ph'}_${pr}.png` });
    const s = await p.evaluate(() => window.__SJ._view3d.stats()); console.log(pr, 'cards', s.cards, 'frames', s.frames, 'tris', s.tris || '');
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
