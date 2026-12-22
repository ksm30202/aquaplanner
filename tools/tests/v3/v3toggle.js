// the 3D view is always the photo look (no look button), opens, closes and reopens cleanly
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); try { localStorage.setItem('aq_3d_look', 'illust'); } catch (_) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__SJ.applySetupPreset('starter', true)); await p.waitForTimeout(400);
  const out = [];
  for (let i = 0; i < 2; i++) { await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(1500);
    out.push(await p.evaluate(() => [window.__SJ._view3d.stats().real, !!document.querySelector('.v3-look'), document.querySelectorAll('#view3d canvas').length]));
    await p.click('.v3-close'); await p.waitForTimeout(400); }
  console.log('real/lookButton/canvases', JSON.stringify(out), 'closed', await p.evaluate(() => !document.querySelector('#view3d canvas')), 'errs', errs); await b.close(); })();
