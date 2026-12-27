// the floor from a fixed camera. node r543f.js <out> <preset> <yaw> <pitch> [x y w h crop share]
process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [, , out, id, yaw, pitch] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const c = await b.newContext({ viewport: { width: +(process.env.VW || 900), height: +(process.env.VH || 700) }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD', e.message); });
 await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
 await p.evaluate(id => { const J = window.__SJ; J.applySetupPreset(id, true); J.state.lightForceOn = true; J.recalcAndRenderAll(true); document.getElementById('btnView3D').click(); }, id);
 await p.waitForFunction(() => window.__SJ._view3dOn, null, { timeout: 60000 });
 await p.evaluate(v => { window.__k = setInterval(() => Object.assign(window.__SJ._view3d.view, { yaw: v[0], aYaw: v[0], pitch: v[1], aPitch: v[1], zoom: 0.55, aZoom: 0.55, idle: 0 }), 30); }, [+yaw, +pitch]);
 await p.waitForTimeout(5000); await p.locator('.v3-stage canvas').screenshot({ path: out }); console.log(out, 'bad', bad); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 200)); process.exit(1); });
