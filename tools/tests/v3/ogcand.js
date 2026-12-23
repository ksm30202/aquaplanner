// candidate tank pictures for the share image: node ogcand.js <preset>
const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const pr = process.argv[2];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2, locale: 'ko-KR' }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(3500);
  await p.locator('#aquariumCanvas').screenshot({ path: `ux/og2d_${pr}.png` });
  await p.setViewportSize({ width: 640, height: 480 }); await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(6000);
  const u = await p.evaluate(() => window.__SJ._view3d.shot().toDataURL('image/png')); fs.writeFileSync(`ux/og3d_${pr}.png`, Buffer.from(u.split(',')[1], 'base64')); await b.close(); })();
