process.env.SJ_HOME = 'simple';
// the calculators against sums done here. node r514k.js <lang>
const [, , LANG = 'ko'] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 500)); } else console.log('  ok', nm, String(x).slice(0, 200)); };
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.openToolsModal('calc'); }); await wt(700);
  const EN = LANG === 'en', GAL = 3.78541;
  const set = async (vals) => { await p.evaluate((vals) => { for (const [id, v] of Object.entries(vals)) { const e = document.getElementById(id); if (!e) continue; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } }, vals); await wt(250); };
  const out = (id) => p.evaluate((id) => document.getElementById(id)?.innerText.replace(/\s+/g, ' ').trim() || '(none)', id);
  const info = await p.evaluate(() => Object.fromEntries(['tlVol', 'tlSaltPct', 'tlDoseMl', 'tlDosePerL', 'tlTankC', 'tlNewC', 'tlWcPct', 'tlMixVol', 'tlMixCold', 'tlMixHot', 'tlCurTds', 'tlTgtTds', 'tlNewTds', 'tlTdsVol'].map(id => { const e = document.getElementById(id); return [id, e ? `${e.tagName}:${e.value}${e.dataset.tempUnit ? ':' + e.dataset.tempUnit : ''}${e.tagName === 'SELECT' ? '[' + [...e.options].map(o => o.value).join(',') + ']' : ''}` : 'missing']; })));
  console.log('   fields:', JSON.stringify(info));
  const num = (t, rx) => { const m = t.match(rx); return m ? parseFloat(m[1].replace(/,/g, '')) : NaN; };
  const V = (l) => EN ? (l / GAL).toFixed(3) : String(l), T = (cdeg) => EN ? String(Math.round((cdeg * 9 / 5 + 32) * 10) / 10) : String(cdeg);
  // salt
  for (const [l, pct] of [[40, 0.3], [100, 0.5], [7.5, 0.1], [48.1, 0.3]]) {
    const hasPct = /\[.*\]/.test(info.tlSaltPct) ? info.tlSaltPct.includes(String(pct)) : true; if (!hasPct) continue;
    await set({ tlVol: V(l), tlSaltPct: String(pct) }); const t = await out('tlSaltOut'); const g = num(t, /([\d,.]+)\s?g/);
    ok(`salt ${l}L at ${pct}% = ${l * pct * 10}g`, Math.abs(g - l * pct * 10) <= Math.max(1, l * pct * 10 * 0.02), t.slice(0, 150));
  }
  // liquid dose
  for (const [l, ml, per] of [[40, 5, 40], [100, 1, 10], [48.1, 2.5, 20], [15, 10, 100]]) {
    await set({ tlVol: V(l), tlDoseMl: String(ml), tlDosePerL: V(per) }); const t = await out('tlDoseOut'); const g = num(t, /([\d,.]+)\s?mL/);
    const want = ml * l / per; ok(`dose ${ml}mL per ${per}L in ${l}L = ${Math.round(want * 100) / 100}mL`, Math.abs(g - want) <= Math.max(0.06, want * 0.02), t.slice(0, 120));
  }
  // water change temperature
  for (const [tc, nc, pc] of [[25, 15, 30], [26, 26, 50], [24, 30, 20], [20, 5, 50]]) {
    await set({ tlTankC: T(tc), tlNewC: T(nc), tlWcPct: String(pc) }); const t = await out('tlWcOut'); const want = tc * (1 - pc / 100) + nc * pc / 100;
    const got = EN ? num(t, /\/\s*([\d.]+)\s?°C/) : num(t, /:\s*([\d.]+)\s?°C/);
    ok(`water change ${pc}% of ${nc}°C into ${tc}°C = ${Math.round(want * 10) / 10}°C`, Math.abs(got - want) <= 0.11, t.slice(0, 170));
  }
  // tap mix
  for (const [vol, tc, cold, hot] of [[10, 25, 12, 48], [20, 28, 5, 60], [15, 22, 22, 50]]) {
    await set({ tlTankC: T(tc), tlMixVol: V(vol), tlMixCold: T(cold), tlMixHot: T(hot) }); const t = await out('tlMixOut');
    const hotL = vol * (tc - cold) / (hot - cold);
    const gotHot = EN ? num(t, /Hot [\d.]+ gal \(([\d.]+)L\)/) : num(t, /(?:온수|お湯)\s*([\d.]+)L/), gotCold = EN ? num(t, /Cold [\d.]+ gal \(([\d.]+)L\)/) : num(t, /(?:냉수|冷水)\s*([\d.]+)L/);
    ok(`tap mix ${vol}L to ${tc}°C from ${cold}/${hot}°C = hot ${Math.round(hotL * 10) / 10}L`, Math.abs(gotHot - hotL) <= 0.16 && Math.abs(gotHot + gotCold - vol) <= 0.16, t.slice(0, 190));
  }
  // TDS
  for (const [cur, tgt, nw, vol] of [[300, 200, 50, 48], [250, 220, 100, 100], [400, 150, 0, 60]]) {
    await set({ tlCurTds: String(cur), tlTgtTds: String(tgt), tlNewTds: String(nw), tlTdsVol: V(vol) }); const t = await out('tlTdsOut');
    const pct = (cur - tgt) / (cur - nw) * 100, got = num(t, /([\d.]+)\s?%/), gl = EN ? num(t, /\/\s*([\d.]+)\s?L/) : num(t, /約?약?\s*([\d.]+)\s?L/);
    ok(`TDS ${cur}→${tgt} with ${nw} water in ${vol}L = ${Math.round(pct)}% (${Math.round(vol * pct) / 100}L)`, Math.abs(got - pct) <= 1 && Math.abs(gl - vol * pct / 100) <= Math.max(0.6, vol * 0.012), t.slice(0, 200));
  }
  // junk in every field: a message, never NaN
  await set({ tlVol: '', tlDoseMl: '-3', tlDosePerL: '0', tlTankC: '', tlNewC: 'x', tlWcPct: '900', tlMixVol: '-1', tlMixCold: '90', tlMixHot: '10', tlCurTds: '100', tlTgtTds: '300', tlNewTds: '100', tlTdsVol: '0' });
  const j = await p.evaluate(() => ['tlSaltOut', 'tlDoseOut', 'tlWcOut', 'tlMixOut', 'tlTdsOut'].map(id => id + ': ' + (document.getElementById(id)?.innerText.replace(/\s+/g, ' ').trim().slice(0, 90) || '(empty)')));
  ok('junk input gives a message, not NaN', !j.some(x => /NaN|undefined|Infinity|\(empty\)|-\d+(\.\d+)?\s?(g|mL|L)\b/.test(x)), j.join(' || '));
  console.log('   junk:', j.join(' || '));
  const lay = await p.evaluate(() => { const m = document.querySelector('.modal-backdrop.open'); const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const o = []; for (const e of m.querySelectorAll('button, label, input, select, b, small, span')) { const r = e.getBoundingClientRect(); if (r.width > 3 && (r.right > br.right + 2 || r.left < br.left - 2)) o.push((e.innerText || e.id).slice(0, 20)); } return { o: [...new Set(o)].slice(0, 5), hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok('nothing outside the sheet', !lay.o.length && !lay.hs, JSON.stringify(lay));
  console.log('r514k', LANG, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
