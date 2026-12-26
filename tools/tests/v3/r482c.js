// a cory's dash for air in 3D, facing either way: nose first, one unbroken path. node r482c.js
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref(); let bad = 0; const ok = (n, v, x = '') => { if (!v) { bad++; console.log('BAD', n, x); } else console.log('  ok', n, x); };
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx); await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 150)); });
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500); await p.evaluate(() => { __SJ.applySetupPreset('intermediate_angel', true); });
  await p.waitForTimeout(600); await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(3500);
  for (const dir of [1, -1]) { await p.evaluate((dir) => { const e = __SJ.state.entities.filter(e => e.habit === 'cory')[dir > 0 ? 0 : 1]; window.__e = e; window.__k = __SJ.state.entities.filter(e => e.habit === 'cory').indexOf(e); e.mode = 'pause'; e.timer = 3; e.facing = dir; }, dir); await p.waitForTimeout(2500);
    await p.evaluate(() => { const e = window.__e; e.mode = 'gulp'; e.tx = Math.max(0.05, Math.min(0.95, e.nx + 0.03 * e.facing)); e.ty = 0.1; });
    const rows = []; for (let i = 0; i < 90; i++) { await p.waitForTimeout(100); const r = await p.evaluate(() => { const e = window.__e, f = __SJ._view3d.fishDbg().filter(f => f.habit === 'cory')[window.__k]; return { mode: e.mode, up: e.ty < e.ny, x: f.x, y: f.y, z: f.z, yaw: f.yaw, nose: f.noseY, len: f.len }; }); if (r.mode !== 'gulp') break; rows.push(r); }
    const up = rows.filter(r => r.up).slice(4), dn = rows.filter(r => !r.up).slice(5); let jump = 0, turn = 0; for (let i = 1; i < rows.length; i++) { jump = Math.max(jump, Math.hypot(rows[i].x - rows[i - 1].x, rows[i].z - rows[i - 1].z)); turn = Math.max(turn, Math.abs(rows[i].yaw - rows[0].yaw)); }
    const rise = Math.max(...rows.map(r => r.y)) - rows[0].y;
    ok(`facing ${dir}: nose up on the way up`, up.length > 5 && up.every(r => r.nose > 0.3), `n ${up.length} min ${Math.min(...up.map(r => r.nose)).toFixed(2)}`);
    ok(`facing ${dir}: nose down on the way back`, dn.length > 5 && dn.every(r => r.nose < -0.2), `n ${dn.length} max ${Math.max(...dn.map(r => r.nose)).toFixed(2)}`);
    ok(`facing ${dir}: no jump sideways, no spin`, jump < rows[0].len * 0.6 && turn < 0.3, `jump ${jump.toFixed(2)}cm turn ${turn.toFixed(2)} len ${rows[0].len.toFixed(1)}`);
    ok(`facing ${dir}: it really goes up`, rise > 15, `rise ${rise.toFixed(1)}cm`); }
  console.log('r482c', bad, 'bad'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
