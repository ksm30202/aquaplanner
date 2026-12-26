const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref();
 const c = await b.newContext({ viewport: { width: 900, height: 700 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
 await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
 await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.recalcAndRenderAll(true); document.getElementById('btnView3D').click(); }); await p.waitForTimeout(5000);
 const t0 = await p.evaluate(() => { const e = [...document.querySelectorAll('#view3d button')].find(x => /조명/.test(x.textContent)); const t = e.textContent.trim(); e.click(); return t; }); await p.waitForTimeout(4500);
 console.log(t0, '→', await p.evaluate(() => [...document.querySelectorAll('#view3d button')].find(x => /조명/.test(x.textContent))?.textContent.trim()), '| lightId', await p.evaluate(() => __SJ.state.lightId + ' on=' + (__SJ.state.lightOn ?? __SJ.state.lightsOn ?? '?')));
 await p.screenshot({ path: '../t451/v_off2.png' }); console.log('errors', errs.join(' | ') || 'none'); await b.close(); })();
