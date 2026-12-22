// red plants side by side in 3D: node redshot.js ; writes ux/red.png
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const SJ = window.__SJ; SJ.applySetupPreset('starter', true); const ids = ['pl_ludwigia', 'pl_rotala', 'pl_alternanthera', 'pl_tiger_lotus', 'pl_rotala_macrandra', 'pl_rotala_rotundifolia', 'pl_ludwigia_repens', 'pl_hygrophila'];
    SJ.state.hardscapeItems = []; SJ.state.plantItems = ids.map((id, i) => ({ uid: 'pl_t' + i, id, size: 'M', nx: 0.08 + i * 0.12, ny: 0.88, nz: 0.5 })); SJ.state.plantCounts = {}; ids.forEach(id => SJ.state.plantCounts[id] = 1); SJ.recalcAndRenderAll(true); });
  await p.waitForTimeout(900);
  const cv = await p.evaluateHandle(() => [...document.querySelectorAll('canvas')].filter(c => c.offsetWidth > 200).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]);
  await cv.asElement().screenshot({ path: 'ux/red_2d.png' }); await p.evaluate(() => window.scrollTo(0, 0));
  await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3500);
  await p.screenshot({ path: 'ux/red_3d.png' }); console.log('errs', errs.slice(0, 3)); await b.close(); })();
