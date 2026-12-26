process.env.SJ_HOME = 'simple';
// Tameo (field collecting) as a visitor: reach it from the simple home, the four tabs, a trip written and kept. node r505t.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 400)); } else console.log('  ok', nm, String(x).slice(0, 160)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const scan = () => p.evaluate(() => {
    const m = document.getElementById('findModal'); const out = [];
    const box = m.querySelector('.modal, .modal-card, .modal-box') || m.firstElementChild; const br = box.getBoundingClientRect();
    for (const e of m.querySelectorAll('button, a, h2, h3, h4, label, summary, th, td, .chip, small, b, span, p, li, input, select')) {
      const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden') continue;
      let sc = false; for (let x = e.parentElement; x && x !== m; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === 'auto' || o === 'scroll') && x.scrollWidth > x.clientWidth + 2) { sc = true; break; } }
      const tx = (e.innerText || e.placeholder || e.value || '').trim().replace(/\s+/g, ' ').slice(0, 26);
      if (!sc && (r.right > Math.min(innerWidth, br.right) + 2 || r.left < Math.max(0, br.left) - 2)) out.push(`outside "${tx}" ${Math.round(r.left)}..${Math.round(r.right)}`);
      else if (e.matches('button, .chip, th, label') && e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis') out.push(`clipped "${tx}"`);
    }
    return { hs: document.documentElement.scrollWidth > innerWidth + 1, out: [...new Set(out)].slice(0, 6), tab: m.querySelector('.find-tab.on')?.dataset.findTab, n: m.querySelectorAll('button').length };
  });
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(500);
  // the way a visitor gets there
  await p.click('[data-view="more"]'); await wt(300); await p.click('[data-view="find"]'); await wt(300);
  const gos = await p.$$eval('#simpleCard [data-go]', es => es.map(e => e.dataset.go + ':' + e.innerText.replace(/\n+/g, ' / ').slice(0, 40))); console.log('   field-guide menu:', gos.join(' | '));
  await p.click('[data-go="btnHomeFind"]'); await wt(1500);
  ok('Tameo opens from More → Field guide', await p.evaluate(() => document.getElementById('findModal').classList.contains('open')));
  for (const t of ['id', 'log', 'guide', 'prep']) {
    await p.evaluate((t) => document.querySelector(`#findModal [data-find-tab="${t}"]`).click(), t); await wt(500);
    const s = await scan(); ok(`tab ${t}: nothing outside the sheet or cut`, !s.hs && !s.out.length && s.tab === t, JSON.stringify(s));
    await p.screenshot({ path: `../t451/t_${LANG}_${W}_${t}.png` });
  }
  // identify: questions narrow the list
  await p.evaluate(() => document.querySelector('#findModal [data-find-tab="id"]').click()); await wt(400);
  const idInfo = () => p.evaluate(() => { const m = document.getElementById('findModal'); return { head: (document.getElementById('findListHead')?.innerText || '').trim().slice(0, 60), cards: m.querySelectorAll('[data-find-id], .find-card, .find-row').length, qs: [...m.querySelectorAll('[data-find-q]')].length, on: m.querySelectorAll('[data-find-q].on, [data-find-v].on, .chip.on').length }; });
  const i0 = await idInfo();
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-find-q][data-find-v], #findModal [data-find-v]')].filter(x => x.getClientRects().length)[1]; e?.click(); }); await wt(500);
  const i1 = await idInfo(); console.log('   identify:', JSON.stringify(i0), '→', JSON.stringify(i1));
  ok('answering a question changes the list', i1.head !== i0.head || i1.cards !== i0.cards || i1.on !== i0.on, JSON.stringify(i1));
  // log: what is there to write a trip
  await p.evaluate(() => document.querySelector('#findModal [data-find-tab="log"]').click()); await wt(500);
  const logUi = await p.evaluate(() => [...document.querySelectorAll('#findBody button, #findBody input, #findBody select, #findBody textarea')].filter(e => e.getClientRects().length).map(e => (e.id || Object.keys(e.dataset).join('+') || e.tagName) + ':' + (e.textContent || e.placeholder || e.type || '').trim().slice(0, 14)).slice(0, 40).join(' | '));
  console.log('   log ui:', logUi.slice(0, 900));
  console.log('r505t', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
