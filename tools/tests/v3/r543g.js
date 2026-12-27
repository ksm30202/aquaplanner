// how far the open ends of wood hang above the floor. node r543g.js <part> <parts>
process.env.SJ_HOME = 'simple'; const ROOT = process.env.SJ_ROOT || '/home/user/aquaplanner', fs = require('fs');
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [, , part = 0, parts = 1] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const c = await b.newContext({ viewport: { width: 240, height: 200 }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c);
 await c.route('**/view3d.js*', r => { const s = fs.readFileSync(ROOT + '/app/features/view3d.js', 'utf8'), k = 'parted: () => parted,'; if (!s.includes(k)) throw new Error('hook'); r.fulfill({ status: 200, contentType: 'text/javascript', body: s.replace(k, k + ' tCards: () => moveCards, tFloor: floorAt,') }); });
 const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message)); await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
 const ids = (await p.evaluate(() => { const J = window.__SJ; return (J.SETUP_PRESETS || J.setupPresets || []).map(x => x.id); }));
 const list = (ids.length ? ids : 'starter starter_live beginner beginner_betta beginner_shrimp intermediate intermediate_angel intermediate_guppy advanced advanced_apisto advanced_wildbetta advanced_monster n_pond n_bitterling n_stream n_mandarin w_japan w_pygmy w_creek w_europe w_australia b_amazon b_peat b_wafrica b_malawi b_rapids'.split(' ')).filter((_, i) => i % parts === +part);
 for (const id of list) {
  const ok = await p.evaluate(id => { const J = window.__SJ; J._view3dOn = false; if (J.applySetupPreset(id, true) === false) return false; J.recalcAndRenderAll(true); document.getElementById('btnView3D').click(); return true; }, id); if (!ok) { console.log(id, '-'); continue; }
  await p.waitForFunction(() => window.__SJ._view3dOn, null, { timeout: 40000 }); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const J = window.__SJ, v = J._view3d, out = []; for (const c of v.tCards()) { const o = [...Object.values(J.state).filter(Array.isArray)].flat().find(h => h && h.uid === c.uid) || {}; if (!c.solid || c.top) continue; let worst = null, foot = 1e9; c.grp.updateMatrixWorld(true);
    c.grp.traverse(m => { if (!m.isMesh || !m.geometry.index) return; const q = m.geometry.attributes.position, V = m.position.clone(); let ring = []; const per = [7, 5].map(x => x + 1).find(x => q.count % x === 0); if (!per) return;
      for (const s of [0, q.count - per]) { let lo = 1e9, hi = -1e9; for (let i = s; i < s + per; i++) { V.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); const h = V.y - v.tFloor(V.x, V.z); lo = Math.min(lo, h); hi = Math.max(hi, h); } ring.push([lo, hi]); }
      for (const [lo, hi] of ring) if (lo < 1.5 && hi > (worst ?? 0)) worst = hi; });
    c.grp.traverse(m => { if (!m.isMesh) return; const q = m.geometry.attributes.position, V = m.position.clone(); for (let i = 0; i < q.count; i += 3) { V.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld); foot = Math.min(foot, V.y - v.tFloor(V.x, V.z)); } });
    out.push([o.hardscapeId || o.itemId || o.id || o.speciesId || c.uid + JSON.stringify(o).slice(0,80), 'end ' + (worst == null ? '-' : worst.toFixed(2)), 'low ' + foot.toFixed(2)]); } return out; });
  for (const x of r) if (/dw_/.test(x[0]) || +x[2].slice(4) > 0) console.log(id, x.join(' ')); await p.evaluate(() => { document.querySelector('#view3d .v3-close, .v3-x')?.click(); }); await p.waitForTimeout(300); }
 await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
