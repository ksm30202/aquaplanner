const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 }, deviceScaleFactor: 1 }); await attach(ctx);
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); } catch (_) {} });
  const p = await ctx.newPage(); p.on('console', m => { if (m.type() !== 'log' && !/GPU stall/.test(m.text())) console.log('C', m.type(), m.text().slice(0, 300)); }); p.on('pageerror', e => console.log('PE', e.message)); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/' + (process.argv[3] || '')); await p.waitForTimeout(1500);
  await p.evaluate((id) => window.__SJ.applySetupPreset(id, true), process.argv[2] || 'intermediate'); await p.waitForTimeout(600); await p.evaluate((ids) => { window.__IDS = ids; }, process.env.IDS || '[]'); await p.evaluate(() => { const h = window.__SJ.state.hardscapeItems; const ids = JSON.parse(window.__IDS); ids.forEach((v, i) => { if (h[i] && v) h[i].id = v; }); console.log('ids', h.map(x => x.id).join()); }); await p.waitForTimeout(300);
  await p.click('#btnView3D'); await p.waitForTimeout(5000);
  const box = await p.locator('#view3d canvas').boundingBox(); const cx = box.width / 2, cy = box.height / 2;
  // look up from low: drag up (pitch down) and zoom in
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 60, cy - 200, { steps: 8 }); await p.mouse.up();
  for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(60); }
  await p.waitForTimeout(1500); await p.screenshot({ path: 'ux/c_low.png' });
  // from high: drag down (pitch up)
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx - 120, cy + 400, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(1500); await p.screenshot({ path: 'ux/c_high.png' });
  console.log('errs', errs); await b.close(); })();
