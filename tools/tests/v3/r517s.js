process.env.SJ_HOME = 'simple';
const [, , LANG = 'ko', W = 390] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 160)); });
 await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1400);
 await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.openToolsModal('symptom'); }); await p.waitForTimeout(500);
 const n = await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open [data-tool-sym]').length);
 for (let i = 0; i < n; i++) {
  const r = await p.evaluate((i) => { const m = document.querySelector('.modal-backdrop.open'); const before = m.innerText.length; const btn = [...m.querySelectorAll('[data-tool-sym]')][i]; const nm = btn.textContent.trim().slice(0, 22); btn.click(); const t = m.innerText; const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const o = []; for (const e of m.querySelectorAll('button, b, li, p, span, small')) { const q = e.getBoundingClientRect(); if (q.width > 3 && (q.right > br.right + 2 || q.left < br.left - 2)) o.push((e.innerText || '').slice(0, 18)); } return { nm, grew: t.length - before, junk: (t.match(/NaN|undefined|Infinity|\[object/g) || []).join(','), o: [...new Set(o)].slice(0, 3), on: btn.classList.contains('on') || btn.getAttribute('aria-pressed') || btn.getAttribute('aria-selected'), hangul: (t.match(/[가-힣]{2,}/g) || []).slice(0, 3).join(',') }; }, i);
  const wrongLang = LANG !== 'ko' && r.hangul;
  if (r.junk || r.o.length || wrongLang) { bad++; console.log('BAD', JSON.stringify(r)); } else console.log('  ok', r.nm, 'Δtext', r.grew);
 }
 const acts = await p.evaluate(() => [...document.querySelectorAll('.modal-backdrop.open [data-tool-wc], .modal-backdrop.open [data-tool-care-wc], .modal-backdrop.open [data-tool-report]')].map(b => Object.keys(b.dataset).join('+') + ':' + b.textContent.trim().slice(0, 30)));
 console.log('   actions:', acts.join(' | '));
 // the "35% in the simulation" button changes the water once and says so
 const wc = await p.evaluate(async () => { const s = __SJ.state; s.nitrate = 60; __SJ.recalcAndRenderAll(false); const b = document.querySelector('.modal-backdrop.open [data-tool-wc]'); if (!b) return null; const n0 = s.nitrate; b.click(); await new Promise(r => setTimeout(r, 400)); return { n0, n1: Math.round(s.nitrate * 10) / 10, toast: document.getElementById('toast').innerText.slice(0, 80) }; });
 console.log('   wc:', JSON.stringify(wc));
 if (wc && !(wc.n1 < wc.n0 && wc.toast)) { bad++; console.log('BAD water change from the tool did nothing visible'); }
 console.log('r517s', LANG, W, n, 'symptoms', bad, 'bad'); await b.close(); })();
