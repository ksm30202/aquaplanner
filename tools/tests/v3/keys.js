const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(2500);
  console.log(await p.evaluate(() => Object.keys(window.__SJ).filter(k => /state|apply|preset|recalc|SPECIES|advance|sim/i.test(k)).join(' ')));
  await b.close(); })();
