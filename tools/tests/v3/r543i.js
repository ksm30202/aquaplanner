// one-sided meshes whose faces point inward. node r543i.js <part> <parts>
process.env.SJ_HOME = 'simple'; const ROOT = process.env.SJ_ROOT || '/home/user/aquaplanner', fs = require('fs');
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [, , part = 0, parts = 1] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const c = await b.newContext({ viewport: { width: 240, height: 200 }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c);
 await c.route('**/view3d.js*', r => { const s = fs.readFileSync(ROOT + '/app/features/view3d.js', 'utf8'), k = 'parted: () => parted,'; if (!s.includes(k)) throw new Error('hook'); r.fulfill({ status: 200, contentType: 'text/javascript', body: s.replace(k, k + ' tCards: () => moveCards, tScene: () => scene, tFloor: floorAt,') }); });
 const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message)); await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
 const ids = (await p.evaluate(() => { const J = window.__SJ; return (J.SETUP_PRESETS || J.setupPresets || []).map(x => x.id); }));
 const list = (ids.length ? ids : 'starter starter_live beginner beginner_betta beginner_shrimp intermediate intermediate_angel intermediate_guppy advanced advanced_apisto advanced_wildbetta advanced_monster n_pond n_bitterling n_stream n_mandarin w_japan w_pygmy w_creek w_europe w_australia b_amazon b_peat b_wafrica b_malawi b_rapids'.split(' ')).filter((_, i) => i % parts === +part);
 for (const id of list) {
  const ok = await p.evaluate(id => { const J = window.__SJ; J._view3dOn = false; if (J.applySetupPreset(id, true) === false) return false; J.recalcAndRenderAll(true); document.getElementById('btnView3D').click(); return true; }, id); if (!ok) { console.log(id, '-'); continue; }
  await p.waitForFunction(() => window.__SJ._view3dOn, null, { timeout: 40000 }); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const v = window.__SJ._view3d, out = {}; let n = 0; v.tScene().updateMatrixWorld(true);
   v.tScene().traverse(m => { if (!m.isMesh) return; const mt = [].concat(m.material)[0]; if (mt.side === 2) return; const g = m.geometry, q = g.attributes.position, nr = g.attributes.normal, ix = g.index; if (!q || !nr) return; n++;
     // the winding of each face against the normals the light uses
     const T = ix ? ix.count : q.count; let ok = 0, no = 0; const P = k => { const i = ix ? ix.getX(k) : k; return [q.getX(i), q.getY(i), q.getZ(i), nr.getX(i), nr.getY(i), nr.getZ(i)]; };
     for (let t = 0; t + 2 < T; t += 3 * Math.max(1, Math.floor(T / 900))) { const a = P(t), b = P(t + 1), c = P(t + 2), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const d = (u[1] * w[2] - u[2] * w[1]) * (a[3] + b[3] + c[3]) + (u[2] * w[0] - u[0] * w[2]) * (a[4] + b[4] + c[4]) + (u[0] * w[1] - u[1] * w[0]) * (a[5] + b[5] + c[5]); if (d > 0) ok++; else if (d < 0) no++; }
     const flip = m.matrixWorld.determinant() < 0; let par = m.parent, uid = ''; while (par && !par.userData.card) par = par.parent; if (par) uid = par.userData.card.uid; const o = uid && [...Object.values(window.__SJ.state).filter(Array.isArray)].flat().find(h => h && h.uid === uid);
     if (no > ok * 0.15) { const k = (o?.hardscapeId || o?.plantId || o?.id || uid || 'scene') + ' ' + g.type + ' side' + mt.side + (flip ? ' mirrored' : ''); out[k] = (out[k] || 0) + 1; } }); return [n, out]; });
  console.log(id, JSON.stringify(r)); await p.evaluate(() => { document.querySelector('#view3d .v3-close, .v3-x')?.click(); }); await p.waitForTimeout(300); }
 await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
