// the same setup must be laid out the same way in 3D however many setups were applied before it
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1500); let bad = 0;
  for (const pr of (process.argv[2] || 'intermediate,n_stream,b_wafrica').split(',')) { const runs = [];
    for (const pre of [[], ['starter', 'beginner']]) { for (const q of pre) { await p.evaluate((q) => window.__SJ.applySetupPreset(q, true), q); await p.waitForTimeout(200); }
      await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
      await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
      runs.push(await p.evaluate(() => window.__SJ._view3d.dbg().filter(c => c.solid).map(c => c.id + ':' + Math.round((c.min[2] + c.max[2]) / 2)).join(' ')));
      await p.click('.v3-close'); await p.waitForTimeout(250); }
    const same = runs[0] === runs[1]; if (!same) bad++; console.log(pr, same ? 'same' : 'DIFFERENT', same ? '' : runs.join(' || ').slice(0, 300)); }
  console.log('bad', bad); await b.close(); })();
