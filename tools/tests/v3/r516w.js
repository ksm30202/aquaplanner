process.env.SJ_HOME = 'simple';
const [, , LANG = 'ko', W = 390] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 160)); });
 await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1400);
 for (const PR of ['beginner', 'intermediate_angel', 'starter', 't_beginner', 't_advanced']) {
  const r = await p.evaluate((PR) => { const S = __SJ; document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); S.applySetupPreset(PR, true); S.ownTank?.(); S.openToolsModal('weight'); const w = S.calcTankWeight(); const d = S.getTankDims(), c = S.state.computed; const m = document.querySelector('.modal-backdrop.open'); const txt = m.innerText.replace(/\n+/g, ' ¦ '); const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const o = []; for (const e of m.querySelectorAll('button, label, b, small, span, td, th, li')) { const q = e.getBoundingClientRect(); if (q.width > 3 && (q.right > br.right + 2 || q.left < br.left - 2)) o.push((e.innerText || '').slice(0, 20)); } return { w: JSON.stringify({ glassKg: w.glassKg, waterKg: w.waterKg, subKg: w.subKg, decorKg: w.decorKg, totalKg: w.totalKg, level: w.level }), dims: [d.w, d.d, d.h].join('×'), netL: c.netL, txt: txt.slice(0, 500), o: [...new Set(o)].slice(0, 4), junk: (txt.match(/NaN|undefined|Infinity/g) || []).join(',') }; }, PR);
  const w = JSON.parse(r.w); if (Math.abs(w.glassKg + w.waterKg + w.subKg + w.decorKg - w.totalKg) > 0.3 || Math.abs(w.waterKg - r.netL) > 0.11) { bad++; console.log('BAD', PR, 'parts do not add up', r.w); }
  const [tw, td, th] = r.dims.split('×').map(Number);
  const parts = Object.entries(w).filter(([k, v]) => typeof v === 'number' && /Kg$/.test(k) && k !== 'totalKg');
  console.log(PR, r.dims, 'net', r.netL, '|', r.w.slice(0, 300));
  if (r.o.length || r.junk) { bad++; console.log('BAD', PR, 'layout/junk', JSON.stringify(r.o), r.junk); }
  if (!(w.totalKg > r.netL && w.totalKg < r.netL * 3 + 40)) { bad++; console.log('BAD', PR, 'total weight implausible', w.totalKg, 'for', r.netL, 'L'); }
  if (PR === 'beginner') console.log('   text:', r.txt.slice(0, 420));
 }
 // emergency tool: every symptom gives advice
 const s = await p.evaluate(() => { const S = __SJ; document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); S.openToolsModal('symptom'); const m = document.querySelector('.modal-backdrop.open'); const btns = [...m.querySelectorAll('[data-symptom], [data-sym], .sym-btn, .tl-sym button, button[data-tl-sym]')]; const out = []; for (const b of btns) { b.click(); const t = m.innerText; out.push((b.textContent.trim().slice(0, 14)) + ':' + t.length); if (/NaN|undefined/.test(t)) out.push('JUNK'); } return { n: btns.length, out: out.slice(0, 30).join(' | '), keys: btns.length ? '' : [...m.querySelectorAll('button')].slice(0, 16).map(b => Object.keys(b.dataset).join('+') + ':' + b.textContent.trim().slice(0, 10)).join(' | ') }; });
 console.log('symptom', JSON.stringify(s).slice(0, 700));
 console.log('r516w', LANG, bad, 'bad'); await b.close(); })();
