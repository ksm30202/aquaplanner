// a setup as the planner draws it (2D) and as the 3D view opens on a phone: node v2d3d.js <presets> ; env TAG
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter_live,beginner,intermediate,n_pond,beginner_shrimp').split(','), TAG = process.env.TAG || 'dd';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 400, height: 760 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(1200);
    const cv = await p.evaluateHandle(() => [...document.querySelectorAll('canvas')].filter(c => c.offsetWidth > 200).sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]);
    await cv.asElement().scrollIntoViewIfNeeded(); await cv.asElement().screenshot({ path: `ux/${TAG}_${pr}_2d.png` });
    const info = await p.evaluate(() => ({ plants: window.__SJ.state.plantItems.length, warn: document.querySelectorAll('.warn, .alert-item, .issue').length }));
    await p.evaluate(() => window.scrollTo(0, 0)); await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(4000);
    await p.screenshot({ path: `ux/${TAG}_${pr}_3d.png` }); const s = await p.evaluate(() => ({ st: window.__SJ._view3d.stats(), e: window.__SJ._view3d.edgeCheck(), ins: window.__SJ._view3d.inSolid ? window.__SJ._view3d.inSolid() : null }));
    console.log(pr, JSON.stringify(info), 'frames', s.st.frames, 'edge', JSON.stringify(s.e), 'inSolid', JSON.stringify(s.ins).slice(0, 60));
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
