// fish motion: positions stay finite and inside the glass, depth is used, bodies turn
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 700, height: 500 } }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of (process.argv[2] || 'starter,intermediate').split(',')) {
    await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3000);
    const st = await p.evaluate(() => window.__SJ._view3d.stats()); let under = 0, worst = 0, wid = '', own = 0, sp = 0, bad = 0, zmin = 1e9, zmax = -1e9, leanMax = 0, n = 0; const ids = {};
    for (let i = 0; i < (+process.env.N || 12); i++) { await p.waitForTimeout(1200); const d = await p.evaluate(() => window.__SJ._view3d.fishDbg()); n = d.length;
      for (const f of d) { if (![f.x, f.y, f.z, f.yaw].every(Number.isFinite) || Math.abs(f.z) > st.D / 2 || Math.abs(f.x) > st.W / 2 + 1) bad++; if (f.own) { own++; sp += f.speed; } zmin = Math.min(zmin, f.z); zmax = Math.max(zmax, f.z); leanMax = Math.max(leanMax, Math.abs(f.lean)); (ids[f.id] = ids[f.id] || []).push(f.z); if (f.belly < (f.own ? -0.3 : (f.habit === 'burrower' ? -0.6 - 99 * 0 - f.len : -0.6))) { under++; worst = Math.min(worst, f.belly); wid = f.id; } } }
    console.log(pr, 'fish', n, 'bad', bad, 'z', zmin.toFixed(1), zmax.toFixed(1), 'of ±' + st.D / 2, 'own/samples', own, 'avgSpeed cm/s', (sp / Math.max(1, own)).toFixed(1), 'underFloor', under, worst.toFixed(1), wid);
    await p.screenshot({ path: `ux/fish_${pr}.png` }); await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
