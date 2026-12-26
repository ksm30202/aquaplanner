process.env.SJ_HOME = 'simple';
// the card's "after adding one" forecast against what the tank really shows once it is added. node r498c.js <preset> [preset...]
const PRS = process.argv.slice(2);
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const PR of PRS.length ? PRS : ['beginner']) {
    const rows = await p.evaluate((PR) => {
      const S = __SJ, s = S.state, out = [];
      const pc = () => { const c = s.computed, cap = c.effectiveCapacity || 1; return { now: Math.round((c.stockLoad ?? c.totalBioLoad) / cap * 100), adult: Math.round((c.stockAdult ?? c.stockLoad) / cap * 100) }; };
      for (const sp of S.SPECIES) {
        S.applySetupPreset(PR, true);
        const r = S.checkSpeciesCompat(sp).reasons.find(r => /추가 시/.test(r.text));
        s.stockCounts[sp.id] = (s.stockCounts[sp.id] || 0) + 1; S.recalcAndRenderAll(true);
        const a = pc();
        const said = r ? { level: r.level, pct: +(r.text.match(/(\d+)%/) || [])[1], adult: /성체/.test(r.text) } : null;
        const want = a.now > 110 ? { level: 'bad', pct: a.now, adult: false } : a.now > 100 ? { level: 'warn', pct: a.now, adult: false } : a.adult > 100 ? { level: 'warn', pct: a.adult, adult: true } : null;
        if (JSON.stringify(said) !== JSON.stringify(want)) out.push({ id: sp.id, said, want, a });
      }
      return { n: S.SPECIES.length, out };
    }, PR);
    bad += rows.out.length;
    console.log(`${PR}: ${rows.n} species, card forecast differs from the real result: ${rows.out.length}`);
    for (const r of rows.out.slice(0, 6)) console.log('   BAD', JSON.stringify(r));
  }
  console.log('r498c', bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
