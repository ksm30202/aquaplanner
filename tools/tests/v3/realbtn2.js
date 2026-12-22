const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch();
  for (const w of [360, 400]) for (const lang of ['', 'en/']) { const ctx = await b.newContext({ viewport: { width: w, height: 700 } }); await attach(ctx); const p = await ctx.newPage(); await p.goto('http://sj.test/' + lang); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__SJ.applySetupPreset('starter', true)); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const t = document.querySelector('.view-tools'), bs = [...t.querySelectorAll('.vt-btn')].filter(x => x.offsetParent); const tops = new Set(bs.map(x => Math.round(x.getBoundingClientRect().top))); return { n: bs.length, rows: tops.size, right: Math.max(...bs.map(x => x.getBoundingClientRect().right)), vw: innerWidth, real: !!document.getElementById('btnRealLook')?.offsetParent }; });
    console.log(w, lang || 'ko', JSON.stringify(r)); const el = await p.$('.view-tools'); await el.screenshot({ path: `ux/vt_${w}_${lang ? 'en' : 'ko'}.png` }); await ctx.close(); }
  await b.close(); })();
