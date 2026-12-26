process.env.SJ_HOME = 'simple';
// the shopping list against the tank it is for. node r508l.js <lang> <w> <h> <preset...>
const [, , LANG = 'ko', W = 390, H = 780, ...PRS] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 700)); } else console.log('  ok', nm, String(x).slice(0, 170)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  const read = () => p.evaluate(() => {
    const S = __SJ, s = S.state, m = document.getElementById('listModal'), body = document.getElementById('listBody');
    const loc = n => (typeof S.loc === 'function' ? S.loc(n) : (n && (n[s.lang] || n.ko)) || String(n));
    const text = body.innerText;
    const want = [];
    const add = (kind, def) => { if (def) want.push({ kind, name: String(loc(def.name)).split(/[（(]/)[0].trim() }); };
    add('tank', (S.TANK_PRESETS || []).find(t => t.id === s.tankPresetId));
    for (const id of s.selectedFilterIds || []) add('filter', (S.FILTERS || []).find(f => f.id === id));
    add('light', (S.LIGHTS || []).find(l => l.id === s.lightId));
    add('heater', (S.HEATERS || []).find(h => h.id === s.heaterId));
    add('substrate', (S.SUBSTRATES || []).find(x => x.id === s.substrateId));
    for (const [id, n] of Object.entries(s.stockCounts)) if (n > 0) add('animal ×' + n, S.SPECIES.find(x => x.id === id));
    const plantIds = [...new Set(s.plantItems.map(i => i.id))]; for (const id of plantIds) add('plant', (S.PLANTS || []).find(x => x.id === id));
    const hardIds = [...new Set(s.hardscapeItems.map(i => i.id))]; for (const id of hardIds) add('hardscape', (S.HARDSCAPES || S.HARDSCAPE || []).find(x => x.id === id));
    const missing = want.filter(w => w.name && !text.includes(w.name)).map(w => w.kind + ':' + w.name);
    const rows = [...body.querySelectorAll('li, tr, .list-row, .buy-row, .sl-row')].filter(e => e.getClientRects().length);
    const money = t => (t.match(/(?:₩|\$|¥|約)?\s?[\d,]+(?:\.\d+)?\s?(?:원|円|만원)?/g) || []);
    const totals = [...body.querySelectorAll('b, strong, .total, .sl-total, tfoot td, .list-total')].filter(e => /합계|총|Total|合計/.test(e.parentElement?.innerText || e.innerText)).map(e => e.parentElement.innerText.replace(/\s+/g, ' ').slice(0, 90));
    const out = [];
    const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect();
    for (const e of m.querySelectorAll('button, a, label, th, td, small, b, span, li, summary')) { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; let sc = false; for (let x = e.parentElement; x && x !== m; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === 'auto' || o === 'scroll') && x.scrollWidth > x.clientWidth + 2) { sc = true; break; } } if (!sc && (r.right > Math.min(innerWidth, br.right) + 2 || r.left < br.left - 2)) out.push(`outside "${(e.innerText || '').trim().slice(0, 22)}"`); }
    return { open: m.classList.contains('open'), want: want.length, missing, rows: rows.length, totals: totals.slice(0, 4), hs: document.documentElement.scrollWidth > innerWidth + 1, out: [...new Set(out)].slice(0, 5), acts: [...document.querySelectorAll('#listActions button, #listBody button, #listBody input[type="checkbox"]')].filter(e => e.getClientRects().length).map(e => (e.id || Object.keys(e.dataset).join('+') || e.type) + ':' + (e.textContent || '').trim().slice(0, 12)).slice(0, 18).join(' | '), head: text.replace(/\s+/g, ' ').slice(0, 220) };
  });
  for (const PR of PRS.length ? PRS : ['beginner']) {
    await p.evaluate((PR) => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); document.querySelector('[data-list-open]').click(); }, PR); await wt(900);
    const s = await read();
    console.log(`== ${PR}: rows ${s.rows}, expected names ${s.want}`); if (PR === (PRS[0] || 'beginner')) { console.log('   head:', s.head); console.log('   acts:', s.acts); console.log('   totals:', s.totals.join(' || ')); }
    ok(`${PR}: the list opens, nothing outside the sheet`, s.open && !s.hs && !s.out.length, JSON.stringify(s.out));
    ok(`${PR}: everything in the tank is on the list`, !s.missing.length, s.missing.join(' ; '));
    if (PR === (PRS[0] || 'beginner')) await p.screenshot({ path: `../t451/sl_${LANG}_${W}.png` });
  }
  console.log('r508l', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
