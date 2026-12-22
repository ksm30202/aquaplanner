// how the free swimmers move: do they travel the way they point, turn at a believable rate, and actually get somewhere
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter,intermediate,n_pond').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(async () => { const out = []; let prev = null, t0 = performance.now();
      for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 250)); const now = performance.now(), d = window.__SJ._view3d.fishDbg().filter(f => f.own); out.push({ dt: (now - t0) / 1000, d }); t0 = now; }
      return out; });
    let back = 0, steps = 0, maxTurn = 0, path = 0, net = 0, n = r[0].d.length, still = 0;
    for (let k = 0; k < n; k++) { let pl = 0;
      for (let i = 1; i < r.length; i++) { const a = r[i - 1].d[k], c = r[i].d[k]; if (!a || !c) continue; const dx = c.x - a.x, dz = c.z - a.z, m = Math.hypot(dx, dz); pl += m;
        if (m > 0.15) { steps++; const hx = Math.cos(a.yaw), hz = -Math.sin(a.yaw); if ((dx * hx + dz * hz) / m < -0.2) back++; }
        let dy = Math.abs(c.yaw - a.yaw); if (dy > Math.PI) dy = 2 * Math.PI - dy; maxTurn = Math.max(maxTurn, dy / r[i].dt); }
      const a = r[0].d[k], c = r[r.length - 1].d[k]; const nd = Math.hypot(c.x - a.x, c.z - a.z); path += pl; net += nd; if (pl < 1) still++; }
    console.log(pr, 'swimmers', n, 'backward steps', back + '/' + steps, 'max turn rad/s', maxTurn.toFixed(1), 'path cm', (path / n).toFixed(0), 'net cm', (net / n).toFixed(0), 'still', still);
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
