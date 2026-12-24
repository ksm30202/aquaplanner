const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), process.argv[2] || 'intermediate'); await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 30000 }); await p.waitForTimeout(3500);
  console.log('stats', JSON.stringify(await p.evaluate(() => window.__SJ._view3d.stats())));
  await p.screenshot({ path: 'ux/m_before.png' });
  await p.click('.v3-move'); console.log('pressed', await p.getAttribute('.v3-move', 'aria-pressed'));
  // drag a hardscape piece: find its screen pos via moveTest-free approach: use API
  const r = await p.evaluate(() => { const S = window.__SJ; const h = (S.state.hardscapeItems||[])[0]; if (!h) return null; const ok = S._view3d.moveTest(h.uid, 0, 8); return { uid: h.uid, ok, nx: h.nx, nz: h.nz }; });
  console.log('moveTest', JSON.stringify(r));
  // real pointer drag from canvas center downward
  const box = await p.locator('#view3d canvas').boundingBox();
  const cx = box.x + box.width * 0.5, cy = box.y + box.height * 0.62;
  const before = await p.evaluate(() => JSON.stringify([...(window.__SJ.state.plantItems||[]), ...(window.__SJ.state.hardscapeItems||[])].map(i => [i.nx, i.nz])));
  await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(cx + i * 6, cy + i * 8); await p.mouse.up();
  const after = await p.evaluate(() => JSON.stringify([...(window.__SJ.state.plantItems||[]), ...(window.__SJ.state.hardscapeItems||[])].map(i => [i.nx, i.nz])));
  console.log('drag changed', before !== after);
  await p.waitForTimeout(800); await p.screenshot({ path: 'ux/m_after.png' });
  // reopen keeps nz
  await p.click('.v3-close'); await p.waitForTimeout(300); await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas'); await p.waitForTimeout(2500);
  await p.screenshot({ path: 'ux/m_reopen.png' });
  console.log('errs', errs.slice(0, 8)); await b.close(); })();
