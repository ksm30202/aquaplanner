const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 430, height: 860 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await attach(ctx);
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 2 }); } catch (_) {} }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push('console ' + m.text().slice(0, 200)); });
  await p.goto('http://sj.test/' + (process.argv[3] || '')); await p.waitForTimeout(2000);
  if (process.argv[2]) await p.evaluate((id) => window.__SJ.applySetupPreset(id, true), process.argv[2]);
  await p.waitForTimeout(800);
  await p.screenshot({ path: 'ux/low_2d.png' });
  await p.click('#btnView3D'); await p.waitForTimeout(6000);
  console.log(JSON.stringify(await p.evaluate(() => window.__SJ._view3d?.stats())));
  await p.screenshot({ path: 'ux/low_a.png' });
  const box = await p.locator('#view3d canvas').boundingBox();
  if (box) { await p.mouse.move(box.width / 2, box.height / 2); await p.mouse.down(); await p.mouse.move(box.width / 2 + 160, box.height / 2 + 40, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(1200); await p.screenshot({ path: 'ux/low_b.png' }); }
  console.log('errs', errs.slice(0, 8)); await b.close(); })();
