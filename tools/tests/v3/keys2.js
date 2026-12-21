const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(2500);
  console.log(await p.evaluate(() => Object.keys(window.__SJ).filter(k => /draw|render|sprite|thumb|art|entit|fish|plant|hard|tank|dims|subst/i.test(k)).join(' ')));
  console.log(await p.evaluate(() => { const s = window.__SJ.state; return JSON.stringify({ keys: Object.keys(s).filter(k => /item|ent|fish|plant|hard|subst|tank/i.test(k)), p0: s.plantItems[0], h0: s.hardscapeItems[0] }); }));
  await b.close(); })();
