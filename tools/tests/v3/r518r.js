process.env.SJ_HOME = 'simple';
// tankmate suggestions: pressing "+N" (or "swap") on each one must leave a tank with no new warnings. node r518r.js <part> <parts> [lang]
const [, , PART = 0, PARTS = 1, LANG = 'ko'] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
  const ids = await p.evaluate(() => (__SJ.SETUP_PRESETS || __SJ.PRESETS || []).map(x => x.id));
  if (!ids.length) { console.log('STOP no preset list on __SJ:', await p.evaluate(() => Object.keys(__SJ).filter(k => /preset/i.test(k)).join(','))); process.exit(1); }
  let rows = 0, kinds = { ok: 0 }; const seen = new Set();
  for (const PR of ids.filter((x, i) => i % +PARTS === +PART)) {
    const r = await p.evaluate(async (PR) => {
      const S = __SJ, s = S.state, out = [];
      const warn = () => { const m = {}; for (const sp of S.SPECIES) if (s.stockCounts[sp.id] > 0) m[sp.id] = S.checkSpeciesCompat(sp, { forAdd: false }).reasons.filter(r => r.level !== 'info').map(r => r.level + ':' + r.text); return m; };
      const fresh = () => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); S.applySetupPreset(PR, true); S.ownTank?.(); S.openToolsModal('recommend'); };
      fresh();
      const m = () => document.querySelector('.modal-backdrop.open');
      const filters = [...m().querySelectorAll('[data-rec-filter]')].map(e => e.dataset.recFilter);
      let n = 0; const state0 = m().querySelector('.tl-warn') ? (m().innerText.match(/단독 사육|kept alone|単独飼育/) ? 'solo' : 'full') : 'list';
      for (const f of filters.length ? filters : ['all']) {
        fresh(); if (filters.length) m().querySelector(`[data-rec-filter="${f}"]`)?.click();
        const cnt = m().querySelectorAll('[data-tool-add-fish]').length;
        for (let i = 0; i < cnt; i++) {
          fresh(); if (filters.length) m().querySelector(`[data-rec-filter="${f}"]`)?.click();
          const btn = m().querySelectorAll('[data-tool-add-fish]')[i]; if (!btn) { out.push({ f, i, msg: 'list changed between two looks' }); continue; }
          const id = btn.dataset.toolAddFish, N = +btn.dataset.toolAddN, outId = btn.dataset.toolOut || '';
          const w0 = warn(), have0 = s.stockCounts[id] || 0, pct0 = s.computed.stockingPct;
          btn.click(); await new Promise(r => setTimeout(r, 30));
          const w1 = warn(), c = s.computed; n++;
          const msgs = [];
          if ((s.stockCounts[id] || 0) !== have0 + N) msgs.push(`count ${have0}→${s.stockCounts[id] || 0}, button said +${N}`);
          if (outId && (s.stockCounts[outId] || 0) > 0) msgs.push('swapped-out kind still in the tank');
          for (const t of (w1[id] || []).filter(t => !(w0[id] || []).includes(t))) msgs.push('added one warns: ' + t.slice(0, 80));
          for (const k of Object.keys(w1)) if (k !== id) for (const t of w1[k].filter(t => !(w0[k] || []).includes(t.replace(/\d+%/g, x => x)) && !(w0[k] || []).some(o => o.replace(/[\d.]+/g, '#') === t.replace(/[\d.]+/g, '#')))) msgs.push('resident ' + k + ' now warns: ' + t.slice(0, 80));
          if (c.stockingPct > 100) msgs.push(`stocking now ${c.stockingPct}% (was ${pct0}%)`);
          if (outId && c.stockingPct > Math.max(100, pct0)) msgs.push(`swap made it fuller: ${pct0}% → ${c.stockingPct}%`);
          const toast = document.getElementById('toast'); const tt = toast.classList.contains('show') ? toast.innerText.slice(0, 90) : '';
          if (msgs.length) out.push({ f, id, N, outId, adult: c.stockingPctAdult, msgs, toast: tt });
        }
      }
      return { PR, state0, n, out };
    }, PR);
    rows += r.n;
    console.log(`${r.PR}: ${r.state0}, ${r.n} suggestions pressed, ${r.out.length} with trouble`);
    for (const o of r.out) { bad++; const k = (o.msgs || [o.msg]).join(' ; ').replace(/[\d.]+/g, '#').slice(0, 60); if (seen.has(k) && seen.size > 6) continue; seen.add(k); console.log('   BAD', r.PR, o.f, o.id, o.N ? '+' + o.N : '', o.outId ? 'for ' + o.outId : '', '→', (o.msgs || [o.msg]).join(' ; ').slice(0, 330), o.toast ? '| toast: ' + o.toast : ''); }
  }
  console.log('r518r', PART, PARTS, LANG, 'pressed', rows, 'bad', bad);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
