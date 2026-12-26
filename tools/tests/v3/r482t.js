// swimmers facing left in 3D pitch the right way: nose up while their tilt says "rising". node r482t.js <preset>
const { chromium } = require('playwright'); const attach = require('./serve.js'); const PR = process.argv[2] || 'intermediate_angel';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref(); let bad = 0;
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 150)); });
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500); await p.evaluate((pr) => { __SJ.applySetupPreset(pr, true); }, PR);
  await p.waitForTimeout(600); await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3000);
  let n = 0, wrong = 0, big = 0; for (let i = 0; i < 60; i++) { await p.waitForTimeout(200); const r = await p.evaluate(() => { const es = __SJ.state.entities, fs = __SJ._view3d.fishDbg(); return fs.map((f, k) => ({ id: f.id, tilt: es[k]?.sp.id === f.id ? es[k].tilt || 0 : null, nose: f.noseY, own: f.own, surf: f.surf })); });
    for (const f of r) { if (f.tilt == null || f.own || /wall/.test(f.surf)) continue; n++; if (Math.abs(f.tilt) > 0.2) { big++; if (Math.sign(f.nose) === Math.sign(f.tilt) && Math.abs(f.nose) > 0.08) { wrong++; if (wrong < 4) console.log('  wrong', JSON.stringify(f)); } } } }
  console.log('r482t', PR, 'samples', n, 'tilted', big, 'wrong way', wrong, wrong ? 'BAD' : '', bad, 'bad'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
