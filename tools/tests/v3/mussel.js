// mussels: how far they go, whether they stand on stone or wood (2D + 3D), snails' speed, and pictures
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [,, pr, id] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const ctx = await b.newContext({ viewport: { width: 1000, height: 1000 }, locale: 'ko-KR' }); await attach(ctx); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
 await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
 await p.evaluate((pr) => { const SJ = window.__SJ; SJ.applySetupPreset(pr, true); SJ.state.stockCounts = { sh_kr_mussel: 6, sh_kr_snail: 4 }; SJ.refresh ? SJ.refresh() : 0; SJ.syncEntitiesWithStock(); }, pr); await p.waitForTimeout(2500);
 const q = () => p.evaluate(() => { const s = window.__SJ.state, W = window.__SJ.getTankDims().w; return { W, m: s.entities.filter(e => e.sp.shape === 'snail').map(e => { const o = s._hardNorm.filter(h => h.poly && Math.min(...h.poly.map(q => q[1])) < s._floorNy - 0.1).filter(h => { const v = h.poly.filter(q => q[1] > e.ny - 0.07).map(q => q[0]); return v.length && e.nx > Math.min(...v) && e.nx < Math.max(...v); }).length; return [e.sp.id, e.nx * W, e.ny * 40, o, e.mode]; }) }; });
 const a = await q(), log = [a]; for (let i = 0; i < 8; i++) { await p.waitForTimeout(1000); log.push(await q()); }
 a.m.forEach((m, k) => { let mx = 0; for (let i = 1; i < log.length; i++) { const u = log[i - 1].m[k], v = log[i].m[k]; mx = Math.max(mx, Math.hypot(v[1] - u[1], v[2] - u[2])); } const z = log[8].m[k]; console.log(pr, m[0], 'cm in 8s', Math.abs(z[1] - m[1]).toFixed(2), 'max cm/s', mx.toFixed(2), 'on piece', log.filter(l => l.m[k][3]).length, z[4]); });
 const cv = await p.$('canvas'); await cv.screenshot({ path: 'mu_' + id + '_2d.png' });
 await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(5000);
 console.log(JSON.stringify(await p.evaluate(() => window.__SJ._view3d.fishDbg().filter(f => f.id === 'sh_kr_mussel').map(f => [f.x, f.z, f.belly].map(v => v == null ? v : +v.toFixed(1))))));
 await p.screenshot({ path: 'mu_' + id + '_3d.png' }); console.log('errs', errs); await b.close(); })();
