const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 760 } }); await attach(ctx);
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of process.argv[2].split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(900);
    console.log(pr, JSON.stringify(await p.evaluate(() => ({ pl: window.__SJ.state.plantItems.length, w: [...document.querySelectorAll('.warn, .alert-item, .issue')].map(e => e.textContent.trim().slice(0, 70)) })))); }
  await b.close(); })();
