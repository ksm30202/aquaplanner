// every species with a sprite, a few at a time in a big tank: one side shot and one three-quarter shot each.
// node v3all.js [from] [to]   env LOOKV=illust|real, Q='?real=1', VIEWS=side,quarter
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 300, height: 220 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/' + (process.env.Q || '?real=1')); await p.waitForTimeout(1500);
  await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), process.env.LOOKV || 'real');
  const info = await p.evaluate(() => { const SJ = window.__SJ; return { ids: Object.keys(SJ.REAL_SPRITES || {}), sync: typeof SJ.syncEntitiesWithStock, state: !!SJ.state }; });
  if (process.argv[2] === 'info') { console.log(info.ids.length, info.sync, info.state); await b.close(); return; }
  const ids = process.env.IDS ? process.env.IDS.split(',') : info.ids.slice(+process.argv[2] || 0, +process.argv[3] || info.ids.length), V = { side: [Math.PI / 2, 0.05], quarter: [0.65, 0.3], top: [Math.PI / 2, 1.35], front: [0.02, 0.1] };
  const views = (process.env.VIEWS || 'side,quarter').split(',');
  await p.evaluate(() => window.__SJ.applySetupPreset('advanced_monster', true)); await p.waitForTimeout(400);
  for (let k = 0; k < ids.length; k += 10) { const batch = ids.slice(k, k + 10);
    await p.evaluate((batch) => { const SJ = window.__SJ, st = SJ.state; st.stockCounts = {}; st.fishAge = {}; batch.forEach(id => { st.stockCounts[id] = 1; st.fishAge[id + '_0'] = 400; }); st.plants = st.plants || []; st.plantItems = []; st.hardscapeItems = []; SJ.syncEntitiesWithStock(); }, batch);
    await p.waitForTimeout(300); await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2200);
    const have = await p.evaluate(() => window.__SJ._view3d.fishDbg().map(f => f.id));
    for (const id of batch) { if (!have.includes(id)) { console.log('missing', id); continue; }
      for (const v of views) { await p.evaluate((o) => window.__SJ._view3d.focus(o), { id, i: 0, rel: V[v][0], el: V[v][1], d: 1.5 }); await p.waitForTimeout(450); await p.screenshot({ path: `all/${id}_${v}.png`, clip: { x: 0, y: 40, width: 300, height: 180 } }); } }
    await p.click('.v3-close'); await p.waitForTimeout(250); console.log('done', k + batch.length); }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
