// large 3D shots of some setups: node big3d.js <presets> ; env TAG ; prints edge offenders and drawn vs built heights
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 980, height: 640 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of process.argv[2].split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400); await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `ux/big_${process.env.TAG || 'a'}_${pr}.png` });
    const d = await p.evaluate(() => window.__SJ._view3d.dbg().map(c => [c.id, c.drawn, (c.max[1] - c.min[1]).toFixed(1), (c.max[0] - c.min[0]).toFixed(1), (c.max[2] - c.min[2]).toFixed(1), 'x' + c.pos[0], 'gap' + (c.min[1] - c.floor)].map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(' '))); if (process.env.D) console.log(pr, '\n ' + d.join('\n ')); await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs); await b.close(); })();
