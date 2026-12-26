process.env.SJ_HOME = 'simple';
// ready-made tank cards: what the card says against the tank you get. node r512p.js <lang>
const [, , LANG = 'ko'] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
  await p.click('[data-sh="lv1"]'); await p.waitForTimeout(800);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#presetModal [data-preset-group]')].map((e, i) => i));
  const cards = [];
  for (const i of tabs.length ? tabs : [0]) {
    const got = await p.evaluate((i) => { const m = document.getElementById('presetModal'); const t = [...m.querySelectorAll('[data-preset-group]')][i]; if (t) t.click(); return [...m.querySelectorAll('.ps-card')].filter(c => c.getClientRects().length).map(c => ({ id: c.querySelector('[data-preset-apply]')?.dataset.presetApply, title: c.querySelector('.ps-title')?.innerText, spec: [...c.querySelectorAll('.ps-spec span')].map(s => s.innerText.trim()), text: c.innerText.replace(/\n+/g, ' ¦ ') })); }, i);
    for (const g of got) if (g.id && !cards.some(x => x.id === g.id)) cards.push(g);
  }
  console.log('cards', cards.length);
  for (const cd of cards) {
    const r = await p.evaluate((cd) => {
      const S = __SJ, s = S.state; document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
      S.applySetupPreset(cd.id, true);
      const d = S.getTankDims(), comp = s.computed, msgs = [];
      const litres = +(cd.spec.find(x => /^💧/.test(x)) || '').replace(/[^\d.]/g, '');
      const real = comp.waterVolumeL ?? comp.realVolumeL ?? comp.netVolumeL ?? comp.volumeL;
      const dims = (cd.spec.find(x => /^📏/.test(x)) || '').match(/(\d+)×(\d+)×(\d+)/);
      if (dims && (+dims[1] !== Math.round(d.w) || +dims[2] !== Math.round(d.d) || +dims[3] !== Math.round(d.h))) msgs.push(`size ${dims[0]} vs ${d.w}×${d.d}×${d.h}`);
      if (litres && real != null && Math.abs(litres - real) > Math.max(1.5, real * 0.04)) msgs.push(`litres ${litres} vs ${Math.round(real * 10) / 10}`);
      // every animal the card lists, with its count
      const listed = [...cd.text.matchAll(/(?:🐟|🦐|🐌|🐢|🦀|🐸|🦎)\s*([^¦×]+?)\s*×\s*(\d+)/g)].map(m => [m[1].trim(), +m[2]]);
      const have = Object.entries(s.stockCounts).filter(([, n]) => n > 0).map(([id, n]) => [String(S.loc(S.SPECIES.find(x => x.id === id).name)), n]);
      for (const [nm, n] of listed) { const h = have.find(x => x[0] === nm || x[0].startsWith(nm) || nm.startsWith(x[0])); if (!h) msgs.push(`card lists ${nm}×${n}, not in tank`); else if (h[1] !== n) msgs.push(`${nm}: card ×${n}, tank ×${h[1]}`); }
      if (listed.length && listed.length !== have.length) msgs.push(`card lists ${listed.length} kinds, tank has ${have.length}: ${have.map(x => x.join('×')).join(',')}`);
      const sub = (cd.spec.find(x => /^🟫/.test(x)) || '').match(/([\d.]+)\s*cm/); if (sub && Math.abs(+sub[1] - s.substrateDepthCm) > 0.01) msgs.push(`substrate ${sub[1]}cm vs ${s.substrateDepthCm}`);
      const cost = (cd.spec.find(x => /^⚡/.test(x)) || '');
      const warn = S.SPECIES.filter(sp => s.stockCounts[sp.id] > 0).flatMap(sp => S.checkSpeciesCompat(sp, { forAdd: false }).reasons.filter(r => r.level === 'bad').map(r => S.loc(sp.name) + ': ' + r.text.slice(0, 60)));
      return { msgs, keys: real == null ? Object.keys(comp).filter(k => /vol|liter|litre/i.test(k)).join(',') : '', cost, listed: listed.length, bad: warn, pct: comp.stockingPct, adult: comp.stockingPctAdult };
    }, cd);
    if (r.keys) console.log('   (volume key?)', r.keys);
    for (const m of r.msgs) { bad++; console.log('BAD', cd.id, m); }
    if (r.bad.length) { bad++; console.log('BAD', cd.id, 'ready-made tank starts with a danger warning:', r.bad.slice(0, 3).join(' | ')); }
    if (r.pct > 100 || r.adult > 110) console.log('   note', cd.id, `stocking ${r.pct}% now, ${r.adult}% grown`);
    if (!r.listed) console.log('   note', cd.id, 'no animals parsed from card:', cd.text.slice(-160));
  }
  console.log('r512p', LANG, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
