const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 760 } }); await attach(ctx); const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__SJ.applySetupPreset('starter', true)); await p.waitForTimeout(500); await p.click('#btnMoreTools'); await p.waitForTimeout(500);
  console.log(JSON.stringify(await p.evaluate(() => { const e = document.getElementById('btnRealLook'), r = e.getBoundingClientRect(); return { vis: !!e.offsetParent, x: Math.round(r.left), right: Math.round(r.right), y: Math.round(r.top), txt: e.textContent, vw: innerWidth }; })));
  await p.screenshot({ path: 'ux/realbtn_open.png' }); await b.close(); })();
