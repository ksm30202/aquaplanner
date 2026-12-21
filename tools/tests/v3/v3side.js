// low side-angle close-ups of the floor line (the phone view the user reported), one tile per preset
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = process.argv[2].split(','), look = process.env.LOOKV || 'illust', tag = process.env.TAG || 's';
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 640, height: 520 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500);
  await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), look);
  for (const pr of PR) {
    await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(look === 'real' ? 4000 : 2000);
    const box = await p.locator('#view3d canvas').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height * 0.6;
    await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx - 150, cy - 20, { steps: 6 }); await p.mouse.up();
    for (let i = 0; i < 7; i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(50); }
    await p.waitForTimeout(900); await p.screenshot({ path: `ux/${tag}_${pr}.png` });
    await p.click('.v3-close'); await p.waitForTimeout(250);
  }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
