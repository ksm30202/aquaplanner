process.env.SJ_HOME = 'simple';
// every species added once to a tank: does the message after adding keep the warning its card showed before? node r497s.js <preset>
const [, , PR = 'beginner'] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  let errs = 0; p.on('pageerror', e => { errs++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  const rows = await p.evaluate((PR) => {
    const S = __SJ, s = S.state, out = [];
    const stockRe = /수용률|추가 시/;
    for (const sp of S.SPECIES) {
      S.applySetupPreset(PR, true);
      const had = s.stockCounts[sp.id] || 0;
      const before = S.checkSpeciesCompat(sp).reasons.filter(r => r.level !== 'info');
      s.stockCounts[sp.id] = had + 1; S.recalcAndRenderAll(true); S.notifyFishChange(sp.id, 1);
      const t = document.getElementById('toast');
      const tone = ['bad', 'warn', 'ok'].find(k => t.classList.contains(k)) || '';
      const text = t.innerText.split('\n').slice(1).join(' ').replace(/^[⛔⚠️💡 ]+/, '');
      const after = S.checkSpeciesCompat(sp, { forAdd: false }).reasons.filter(r => r.level !== 'info');
      const worstB = before.some(r => r.level === 'bad') ? 'bad' : before.length ? 'warn' : 'ok';
      const lost = before.filter(r => !stockRe.test(r.text) && !after.some(a => a.text === r.text));
      const gained = after.filter(r => !before.some(a => a.text === r.text));
      out.push({ id: sp.id, had, worstB, tone, text: text.slice(0, 70), lost: lost.map(r => r.level + ':' + r.text.slice(0, 60)), gained: gained.map(r => r.level + ':' + r.text.slice(0, 60)), firstB: before[0] ? before[0].level + ':' + before[0].text.slice(0, 60) : '' });
    }
    return out;
  }, PR);
  const rank = { ok: 0, '': 0, warn: 1, bad: 2 };
  const weaker = rows.filter(r => rank[r.tone] < rank[r.worstB]);
  const lost = rows.filter(r => r.lost.length);
  console.log(`${PR}: ${rows.length} species; after-add message weaker than the card before: ${weaker.length}; warnings that vanish once added: ${lost.length}`);
  const seen = new Set();
  for (const r of lost) for (const l of r.lost) { const k = l.replace(/\d+/g, '#'); if (seen.has(k)) continue; seen.add(k); console.log(`   lost  ${r.id} (had ${r.had}): ${l}   → toast [${r.tone}] ${r.text}`); }
  for (const r of weaker.slice(0, 12)) console.log(`   weaker ${r.id} (had ${r.had}): card ${r.firstB} → toast [${r.tone}] ${r.text}`);
  const g = new Set(); for (const r of rows) for (const x of r.gained) { const k = x.replace(/\d+/g, '#'); if (!g.has(k)) { g.add(k); if (g.size <= 8) console.log(`   new after adding  ${r.id}: ${x}`); } }
  console.log('errors', errs);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
