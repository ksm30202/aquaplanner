process.env.SJ_HOME = 'simple';
// every detail sheet (animals, plants, hardscape): opens, no junk text, no words left in the wrong language, nothing outside the sheet. node r526d.js <lang> <w> <part> <parts>
const [, , LANG = 'ko', W = 390, PART = 0, PARTS = 1] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let bad = 0; const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); });
  const list = await p.evaluate(() => { const S = __SJ; return [...S.SPECIES.map(x => ['fish', x.id]), ...(S.PLANTS || []).map(x => ['plant', x.id]), ...(S.HARDSCAPES || S.HARDSCAPE || []).map(x => ['hardscape', x.id])]; });
  const mine = list.filter((x, i) => i % +PARTS === +PART);
  const seen = new Map(); let n = 0;
  for (const [kind, id] of mine) {
    const r = await p.evaluate(async ([kind, id, LANG]) => { const S = __SJ; document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); try { S.openDetailModal(kind, id); } catch (e) { return { err: e.message.slice(0, 120) }; } await new Promise(r => setTimeout(r, 30)); const m = document.getElementById('detailModal'); if (!m.classList.contains('open')) return { err: 'did not open' }; const t = m.innerText; const box = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const out = []; for (const e of m.querySelectorAll('button, b, span, small, td, th, li, p, h3, h4, canvas, img')) { const q = e.getBoundingClientRect(); if (q.width < 3 || q.height < 3) continue; let sc = false; for (let x = e.parentElement; x && x !== m; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === 'auto' || o === 'scroll') && x.scrollWidth > x.clientWidth + 2) { sc = true; break; } } if (!sc && (q.right > Math.min(innerWidth, box.right) + 2 || q.left < box.left - 2)) out.push((e.innerText || e.tagName).trim().slice(0, 18)); } const wrong = LANG === 'ko' ? [] : (t.match(/[가-힣]{2,}/g) || []); const kana = LANG === 'en' ? (t.match(/[ぁ-んァ-ヶ]{2,}/g) || []) : []; const imgs = [...m.querySelectorAll('img')].filter(i => i.complete && !i.naturalWidth).map(i => i.getAttribute('src')); return { len: t.length, junk: (t.match(/NaN|undefined|Infinity|\[object|null(?![a-z])/g) || []).join(','), out: [...new Set(out)].slice(0, 3), wrong: [...new Set([...wrong, ...kana])].slice(0, 4), imgs, empty: (t.match(/[:：]\s*(?=\n|$)/g) || []).length, title: (m.querySelector('h2, h3, .modal-title')?.innerText || '').slice(0, 30) }; }, [kind, id, LANG]);
    n++;
    const msgs = [];
    if (r.err) msgs.push('error: ' + r.err); else { if (r.junk) msgs.push('junk ' + r.junk); if (r.out.length) msgs.push('outside: ' + r.out.join('|')); if (r.wrong.length) msgs.push('wrong language: ' + r.wrong.join(',')); if (r.imgs.length) msgs.push('broken image ' + r.imgs[0]); if (r.len < 120) msgs.push('nearly empty (' + r.len + ')'); }
    if (msgs.length) { bad++; const k = msgs.join(';').replace(/[가-힣ぁ-んァ-ヶA-Za-z0-9_]+/g, '#').slice(0, 40) + kind; seen.set(k, (seen.get(k) || 0) + 1); if (seen.get(k) <= 3) console.log('BAD', kind, id, '→', msgs.join(' ; ').slice(0, 300)); }
  }
  if (errs.length) { bad++; console.log('BAD page errors', [...new Set(errs)].slice(0, 3).join(' | ')); }
  console.log('r526d', LANG, W, PART + '/' + PARTS, 'opened', n, 'of', list.length, 'bad', bad);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
