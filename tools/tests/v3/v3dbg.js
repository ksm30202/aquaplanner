const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 430, height: 860 } }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() !== 'log' && !/GPU stall/.test(m.text())) errs.push(m.type() + ' ' + m.text().slice(0, 300)); });
  const reqs = []; p.on('requestfailed', r => reqs.push(r.url()));
  await p.goto('http://sj.test/?real=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__SJ.applySetupPreset('intermediate', true)); await p.waitForTimeout(500);
  await p.click('#btnView3D');
  for (let i = 0; i < 10; i++) { await p.waitForTimeout(2000); const r = await p.evaluate(() => ({ s: window.__SJ._view3d?.stats?.(), load: !!document.querySelector('.v3-load'), cv: !!document.querySelector('#view3d canvas') })); console.log(i, JSON.stringify(r)); if (r.cv) break; }
  console.log('errs', errs.slice(0, 10), 'failed', reqs.slice(0, 5)); await b.close(); })();
