const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 640, height: 520 } }); await attach(ctx);
  const p = await ctx.newPage(); p.on('console', m => { if (m.text().startsWith('dug')) console.log(m.text()); });
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500); await p.evaluate(() => { localStorage.setItem('aq_3d_look', 'illust'); window.__v3dug = 1; });
  for (const pr of process.argv[2].split(',')) { console.log(pr); await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400); await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(1500); await p.click('.v3-close'); await p.waitForTimeout(200); }
  await b.close(); })();
