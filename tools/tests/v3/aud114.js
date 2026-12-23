const { chromium } = require('playwright'); const attach = require('./serve.js'); const [,, mode] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const c = await b.newContext({ viewport: { width: 700, height: 520 }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(2300); await p.evaluate(() => { const J = window.__SJ; J.applySetupPreset('beginner', true); J.state.realTime = false; J.recalcAndRenderAll(true); });
 if (mode === 'reopen') { await p.evaluate(() => { const J = window.__SJ; J.state.nightMode = true; J.recalcAndRenderAll(true); }); await p.waitForTimeout(1500); await p.screenshot({ path: '../aud11/z_2d_off.png' }); }
 await p.evaluate(() => document.getElementById('btnLook3D').click()); await p.waitForTimeout(9000);
 if (mode === 'toggle') { await p.locator('#view3d button:has-text("조명")').click(); await p.waitForTimeout(8000); }
 await p.screenshot({ path: `../aud11/z_${mode}.png` }); await b.close(); })();
