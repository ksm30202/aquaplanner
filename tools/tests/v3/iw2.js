const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })); const p = await ctx.newPage(); p.on('console', m => /^(CS|TO)/.test(m.text()) && console.log(m.text())); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of process.argv[2].split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400); await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(1500);
    console.log(pr, await p.evaluate(() => { const v = window.__SJ._view3d, u = v.inSolid(), d = v.dbg(); return u.map(q => { const c = d.find(k => k.uid === q); return `${q} ${c.id} floating=${c.fl} pos ${c.pos}`; }); })); await p.click('.v3-close'); await p.waitForTimeout(250); }
  await b.close(); })();
