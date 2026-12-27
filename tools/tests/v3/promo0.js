// candidates for promotion: a real 3D picture of each preset. node promo0.js <ids…>
process.env.SJ_HOME='simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 for (const id of process.argv.slice(2)) { const c = await b.newContext({ viewport: { width: 540, height: 675 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message)); await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
 await p.evaluate(id => { const J = window.__SJ; J.applySetupPreset(id, true); J.ownTank?.(); J.state.lightForceOn = true; J.recalcAndRenderAll(true); document.getElementById('btnView3D').click(); }, id); await p.waitForFunction(() => window.__SJ._view3dOn, null, { timeout: 60000 }); await p.waitForTimeout(5000); await p.screenshot({ path: `../promo/c_${id}.png` }); console.log(id); await c.close(); } await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
