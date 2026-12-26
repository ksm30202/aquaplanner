// 2D tank: does any animal jump between frames? node r486d.js <preset,…> [seconds]
const { chromium } = require('playwright'); const attach = require('./serve.js'); const PR = (process.argv[2] || 'intermediate_angel').split(','); const SEC = +(process.argv[3] || 20);
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref(); const c = await b.newContext({ viewport: { width: 900, height: 700 } }); await attach(c); const p = await c.newPage(); let errs = 0; p.on('pageerror', e => { errs++; console.log('BAD err', e.message.slice(0, 150)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const pr of PR) { await p.evaluate((pr) => { __SJ.applySetupPreset(pr, true); }, pr); await p.waitForTimeout(1200);
    const r = await p.evaluate(async (SEC) => { const prev = new Map(), hits = [], modes = {}; const t0 = performance.now(); let frames = 0; const dims = __SJ.getTankDims(); const Wcm = dims.w || dims.width || 60, Hcm = dims.h || dims.height || 36;
      while (performance.now() - t0 < SEC * 1000) { await new Promise(r => requestAnimationFrame(r)); frames++; const now = performance.now();
        for (const e of __SJ.state.entities) { const q = prev.get(e.key); modes[(e.habit || 'swim') + ':' + e.mode] = 1; if (q) { const dtm = now - q.t, dx = (e.nx - q.nx) * Wcm, dy = (e.ny - q.ny) * Hcm, d = Math.hypot(dx, dy), len = (e.sp.size || e.sp.len || 4); const lim = Math.max(len * 0.5, 1.5) * Math.max(1, dtm / 33); const dtl = Math.abs((e.tilt || 0) - q.tilt);
            if (d > lim) hits.push(`jump ${e.sp.id} ${e.habit || 'swim'}:${q.mode}>${e.mode} ${d.toFixed(1)}cm (${dx.toFixed(1)},${dy.toFixed(1)}) in ${dtm | 0}ms surf ${q.surf}>${e.surface}`);
            else if (dtl > 0.6 * Math.max(1, dtm / 33) && !/wall/.test(e.surface + q.surf)) hits.push(`tilt ${e.sp.id} ${e.habit || 'swim'}:${q.mode}>${e.mode} ${dtl.toFixed(2)}rad in ${dtm | 0}ms`);
            else if (e.facing !== q.facing && now - q.flipT < 250) hits.push(`flicker ${e.sp.id} ${e.habit || 'swim'}:${e.mode} facing flips twice within ${(now - q.flipT) | 0}ms`); }
          prev.set(e.key, { nx: e.nx, ny: e.ny, t: now, mode: e.mode, surf: e.surface, tilt: e.tilt || 0, facing: e.facing, flipT: q && e.facing !== q.facing ? now : (q ? q.flipT : -1e9) }); } }
      return { frames, n: __SJ.state.entities.length, hits, modes: Object.keys(modes).sort().join(' '), dims: Wcm + 'x' + Hcm }; }, SEC);
    const cnt = {}; for (const h of r.hits) { const k = h.split(' ').slice(0, 3).join(' '); (cnt[k] = cnt[k] || { n: 0, ex: h }).n++; }
    console.log(`${pr}: animals ${r.n} frames ${r.frames} tank ${r.dims} hits ${r.hits.length}`); for (const k of Object.keys(cnt).slice(0, 8)) console.log('   ', cnt[k].n, 'x', cnt[k].ex); }
  console.log('r486d errs', errs); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
