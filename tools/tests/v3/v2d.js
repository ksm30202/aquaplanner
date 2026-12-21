const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 900, height: 700 } }); await attach(ctx);
  const p = await ctx.newPage(); await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
  await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), process.argv[2]); await p.waitForTimeout(2500);
  const c = p.locator('canvas').first(); await c.screenshot({ path: 'ux/2d.png' }); await b.close(); })();
