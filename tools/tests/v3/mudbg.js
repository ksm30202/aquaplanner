const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1000, height: 1000 } }); await attach(ctx); const p = await ctx.newPage(); await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1200);
 await p.evaluate(() => { const S = window.__SJ; S.applySetupPreset('n_bitterling', true); S.state.stockCounts = { sh_kr_mussel: 6 }; S.syncEntitiesWithStock(); });
 for (let i = 0; i < 7; i++) { await p.waitForTimeout(1200); console.log(await p.evaluate(() => { const s = window.__SJ.state, r = v => +v.toFixed(3); return JSON.stringify({ n: s._hardNorm.length, f: r(s._floorNy), tops: s._hardNorm.map(h => h.poly ? r(Math.min(...h.poly.map(q => q[1]))) : h.top), e: s.entities.map(e => [r(e.nx), r(e.lookT ?? -9)]), g: s.entities[0].gaps?.map(g => g.map(r)) }); })); }
 await b.close(); })();
