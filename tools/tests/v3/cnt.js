const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(2000);
  console.log(await p.evaluate(() => { const c = {}; window.__SJ.SETUP_PRESETS.forEach(x => c[x.group || 'fish'] = (c[x.group || 'fish'] || 0) + 1); return JSON.stringify(c) + ' groups ' + window.__SJ.PRESET_GROUPS.map(g => g.id).join(','); }));
  await b.close(); })();
