// what changes in the checks when a species' adult size changes: node sizediff.js '{"tr_black_molly":6.5}'
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  const out = await p.evaluate((chg) => { const SJ = window.__SJ, st = SJ.state; const all = SJ.SPECIES; const res = {};
    const run = () => { const o = {}; for (const id of Object.keys(chg)) for (const tank of ['tank45', 'tank60', 'tank90']) { SJ.applySetupPreset('starter', true); st.tankPresetId = tank;
        for (const sp of all) { st.stockCounts = { [id]: 4, [sp.id]: sp.id === id ? 4 : 4 }; let e; try { SJ.calculateEcosystem(); e = st.computed || {}; } catch (x) { o[id + tank + sp.id] = 'ERR'; continue; }
          o[`${id}|${tank}|${sp.id}`] = (e.diagnostics || []).map(d => d.level + ':' + String(d.text).slice(0, 60)).sort().join(' ## ') + ' @' + Math.round((e.stockingPct ?? e.stockPct ?? e.stocking ?? 0)); } } return o; };
    const a = run(); for (const [id, v] of Object.entries(chg)) all.find(s => s.id === id).sizeCm = v; const c = run(); const diff = [];
    let stockOnly = 0; for (const k of Object.keys(a)) if (a[k] !== c[k]) { const A = new Set(a[k].split(' @')[0].split(' ## ')), C = new Set(c[k].split(' @')[0].split(' ## ')); const add = [...C].filter(x => !A.has(x) && !/과밀 사육|스트레스/.test(x)), del = [...A].filter(x => !C.has(x) && !/과밀 사육|스트레스/.test(x)); if (!add.length && !del.length) { stockOnly++; continue; } diff.push(k + ' +' + JSON.stringify(add) + ' -' + JSON.stringify(del)); } diff.push('stock-only changes ' + stockOnly); return { n: Object.keys(a).length, diff, keys: Object.keys(SJ).filter(k => /calc|SPECIES/.test(k)) }; }, JSON.parse(process.argv[2]));
  console.log(out.n, out.keys.join(','), 'changed', out.diff.length); console.log(out.diff.filter(d => !/tank45|tank90/.test(d)).join('\n')); await b.close(); })();
