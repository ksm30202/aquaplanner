const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 900 } }); await attach(ctx); const errs = [];
  for (const lg of ['', 'en/', 'ja/']) { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(lg + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(lg + 'console ' + m.text().slice(0, 140)); });
    await p.goto('http://sj.test/' + lg); await p.waitForTimeout(2500);
    console.log(lg || 'ko', JSON.stringify(await p.evaluate(() => ({ sj: Object.keys(window.__SJ || {}).length, cyc: !!document.getElementById('btnNewCycle'), ver: (document.body.innerText.match(/r\d{3}/) || [])[0], title: document.title.slice(0, 40) }))));
    await p.close(); }
  console.log('errors', errs.length, errs.slice(0, 6)); await b.close(); })();
