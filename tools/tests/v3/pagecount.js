// the species pages' "how many fit" figures, as the page generator works them out: node pagecount.js '{"tr_dwarf_gourami":7}'
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate((chg) => { const SJ = window.__SJ, st = SJ.state; SJ.applySetupPreset('starter', true);
    const run = () => { const o = {}; for (const id of Object.keys(chg)) { o[id] = []; for (const tk of ['tank30', 'tank45', 'tank60', 'tank90', 'tank120']) { st.tankPresetId = tk; let best = 0;
      for (let n = 1; n <= 300; n++) { st.stockCounts = { [id]: n }; SJ.calculateEcosystem(); const c = st.computed; if ((c.stockingPctAdult ?? c.stockingPct) > 60) break; best = n; } o[id].push(best); } } return o; };
    const a = run(); for (const [id, v] of Object.entries(chg)) SJ.SPECIES.find(s => s.id === id).sizeCm = v; return { before: a, after: run() }; }, JSON.parse(process.argv[2])))); await b.close(); })();
