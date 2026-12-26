// who sits inside a stone/log in 3D, and what it looks like. node r485i.js <preset> <id-regex> <out>
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [, , PR, RX, OUT = 'in'] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref();
  const ctx = await b.newContext({ viewport: { width: 900, height: 640 } }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 150)));
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500); await p.evaluate((pr) => { __SJ.applySetupPreset(pr, true); if (!process?.x) { __SJ.state.plantItems = []; __SJ.recalcAndRenderAll(true); } }, PR).catch(async () => { await p.evaluate((pr) => { __SJ.state.plantItems = []; __SJ.recalcAndRenderAll(true); }, PR); });
  await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(6000);
  const r = await p.evaluate((rx) => __SJ._view3d.fishDbg().filter(f => new RegExp(rx).test(f.id)).map(f => ({ id: f.id, surf: f.surf, x: +f.x.toFixed(1), y: +f.y.toFixed(1), z: +f.z.toFixed(1), inside: +f.inside.toFixed(1), belly: +f.belly.toFixed(1), tall: +f.tall.toFixed(1), len: +f.len.toFixed(1) })), RX);
  for (const f of r) console.log(JSON.stringify(f)); await p.screenshot({ path: `../t451/${OUT}.png` }); await b.close(); })();
