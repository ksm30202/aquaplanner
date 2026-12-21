// every recommended setup, both looks: report rooted plants not standing on the floor, tied plants away from their host, hovering stones/wood
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter,starter_live,beginner,beginner_betta,beginner_shrimp,intermediate,intermediate_angel,intermediate_guppy,advanced,advanced_apisto,advanced_wildbetta,advanced_monster,n_pond,n_bitterling,n_stream,n_mandarin,w_japan,w_pygmy,w_creek,w_europe,w_australia,b_amazon,b_peat,b_wafrica,b_malawi,b_rapids,t_starter,t_beginner,t_intermediate,t_advanced').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 700, height: 500 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500); let bad = 0;
  for (const look of ['real', 'illust']) { await p.evaluate((l) => { localStorage.setItem('aq_3d_look', l); }, look);
   for (const pr of PR) {
    await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(look === 'real' ? 3500 : 1500);
    
    const d = await p.evaluate(() => window.__SJ._view3d.dbg()); const out = []; if (process.env.DBG) console.log(d.filter(c => c.solid || c.tied).map(c => JSON.stringify([c.id, c.tied, c.pos, c.min, c.max, c.floor])).join('\n'));
    for (const c of d) { if (c.float || c.top || c.fl) continue; const lo = c.min[1] - c.floor;
      if (c.solid) { if (lo > 0.8) out.push(`${c.id} solid hovers ${lo.toFixed(1)}`); continue; }
      if (c.tied) { const g = (c.drawn ? c.py : c.min[1]) - c.floor; if (!c.on && (g > 0.5 || g < -3)) out.push(`${c.id} tied, no host, ${g.toFixed(1)} off floor`); continue; }
      const g = c.drawn ? c.py - c.floor : lo; if (g > 0.3 || g < -3) out.push(`${c.id} rooted off floor ${g.toFixed(1)}`);
    }
    if (process.env.MOVE) { const mv = await p.evaluate(() => { const S = window.__SJ, v = S._view3d, st = v.stats(); let n = 0;
        for (const it of [...(S.state.plantItems || []), ...(S.state.hardscapeItems || [])]) for (const [fx, fz] of [[-0.3, 0.25], [0.28, -0.3]]) if (v.moveTest(it.uid, fx * st.W, fz * st.D)) n++;
        return { n, d: v.dbg() }; });
      for (const c of mv.d) { if (c.float || c.top || c.fl) continue; const lo = c.min[1] - c.floor;
        if (c.solid) { if (lo > 0.8) out.push(`MOVED ${c.id} solid hovers ${lo.toFixed(1)}`); continue; }
        const g = (c.drawn ? c.py : lo) - (c.drawn ? c.floor : 0);
        if (c.tied ? (!c.on && (g > 0.5 || g < -3)) : (g > 0.3 || g < -3)) out.push(`MOVED ${c.id} ${c.tied ? 'tied' : 'rooted'} off floor ${g.toFixed(1)}`); }
      out.push('moves ' + mv.n); }
    bad += out.filter(o => !o.startsWith('moves')).length; console.log(look, pr, out.join(' | ') || 'ok');
    await p.click('.v3-close'); await p.waitForTimeout(250);
  } }
  console.log('bad', bad, 'errs', errs.slice(0, 3)); await b.close(); })();
