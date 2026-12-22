// close-ups of one fish from the side, three-quarter front, front and above: node v3model.js <preset> <speciesId,...>
const { chromium } = require('playwright'); const attach = require('./serve.js');
const pr = process.argv[2] || 'starter', ids = (process.argv[3] || '').split(',').filter(Boolean);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 420, height: 320 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || /WebGL|shader/i.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500);
  if (process.env.LOOKV) await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), process.env.LOOKV);
  await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
  await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500);
  const all = await p.evaluate(() => [...new Set(window.__SJ._view3d.fishDbg().map(f => f.id))]); console.log('species', all.join(','));
  const views = [['side', Math.PI / 2, 0.05], ['quarter', 0.6, 0.25], ['front', 0.02, 0.1], ['top', Math.PI / 2, 1.35]];
  for (const id of (ids.length ? ids : all)) for (const [nm, rel, el] of views) { await p.evaluate((o) => window.__SJ._view3d.focus(o), { id, i: 0, rel, el, d: +process.env.DIST || 1.7 }); await p.waitForTimeout(700); await p.screenshot({ path: `ux/md_${id}_${nm}.png` }); }
  console.log('errs', errs.slice(0, 4)); await b.close(); })();
