// rooted plants standing inside a stone or a piece of wood (their leaves would show through it)
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter,starter_live,beginner,beginner_betta,beginner_shrimp,intermediate,intermediate_angel,intermediate_guppy,advanced,advanced_apisto,advanced_wildbetta,advanced_monster,n_pond,n_bitterling,n_stream,n_mandarin,w_japan,w_pygmy,w_creek,w_europe,w_australia,b_amazon,b_peat,b_wafrica,b_malawi,b_rapids,t_starter,t_beginner,t_intermediate,t_advanced').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/' + (process.env.Q || '?real=1')); await p.waitForTimeout(1500);
  if (process.env.LOOKV) await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), process.env.LOOKV);
  let tot = 0;
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(1500);
    const d = await p.evaluate(() => window.__SJ._view3d.dbg());
    const sol = d.filter(c => c.solid && !c.top), pl = d.filter(c => !c.solid && !c.tied && !c.float && !c.top);
    const hits = [];
    for (const q of pl) for (const s of sol) { const cx = (q.min[0] + q.max[0]) / 2, cz = (q.min[2] + q.max[2]) / 2, sx = (s.min[0] + s.max[0]) / 2, sz = (s.min[2] + s.max[2]) / 2, rx = (s.max[0] - s.min[0]) / 2 * 0.7, rz = (s.max[2] - s.min[2]) / 2 * 0.7;
      if (Math.abs(cx - sx) < rx && Math.abs(cz - sz) < rz && s.max[1] - q.min[1] > 1.5) hits.push(q.id + ' in ' + s.id); }
    const ins = await p.evaluate(() => ({ still: window.__SJ._view3d.inSolid(), moved: window.__SJ._view3d.stats().movedOut, edge: window.__SJ._view3d.edgeCheck() }));
    tot += ins.still.length; console.log(pr, 'plants', pl.length, 'solids', sol.length, 'moved out', ins.moved, 'still inside', ins.still.length, 'edge', JSON.stringify(ins.edge).slice(0, 40));
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('total', tot, 'errs', errs.slice(0, 3)); await b.close(); })();
