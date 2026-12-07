// r198: the care notebook suggests intervals from the tank on screen.  node caresugtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const st = () => p.evaluate(() => { const el = document.getElementById('careCard'); return { pct: __S.computed.stockingPctAdult, sug: [...el.querySelectorAll('.care-sug')].map(x => [x.dataset.careSugRow, x.textContent, +x.querySelector('button').dataset.v]), sel: [...el.querySelectorAll('select[data-care-every]')].map(x => +x.value), store: JSON.parse(localStorage.getItem('aq_care') || 'null'), txt: el.textContent,
      fits: [...el.querySelectorAll('.care-sug')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }), sw: document.documentElement.scrollWidth <= innerWidth }; });
    const open = async (v) => { await p.evaluate((v) => { const el = document.getElementById('careCard'); el.open = v; }, v); await p.waitForTimeout(200); };
    const setStock = async (id, n) => { await p.evaluate(([id, n]) => { for (const k of Object.keys(__S.stockCounts)) __S.stockCounts[k] = 0; __S.stockCounts[id] = n; __R(); }, [id, n]); await p.waitForTimeout(300); };
    const want = (pct) => [pct > 100 ? 3 : pct > 80 ? 5 : pct > 40 ? 7 : 10, pct > 100 ? 21 : pct > 50 ? 30 : 45];
    // a light tank
    await setStock('tr_neon', 2); await open(true); let a = await st(); let w = want(a.pct);
    ok(`${lang}: a lightly stocked tank (${a.pct}%) suggests a longer water-change interval than the default, naming the percentage`, a.pct > 0 && a.pct <= 40 && a.sug.some(x => x[0] === 'wc' && x[2] === 10 && x[1].includes(a.pct + '%')) && a.sel[0] === 7 && a.store === null && a.fits && a.sw && !/undefined|NaN/.test(a.txt), JSON.stringify([a.pct, a.sug, a.sel]));
    await p.evaluate(() => document.querySelector('[data-care-sug="wc"]').click()); await p.waitForTimeout(200); a = await st();
    ok(`${lang}: "use" sets the interval, saves it, and the suggestion for it goes away`, a.sel[0] === 10 && a.store && a.store.every.wc === 10 && !a.sug.some(x => x[0] === 'wc'), JSON.stringify([a.sel, a.store, a.sug]));
    // an overfull tank, seen when the notebook is opened again
    await open(false); await setStock('tr_oscar', 12); await open(true); a = await st();
    ok(`${lang}: after the tank on screen becomes overfull (${a.pct}%), reopening the notebook suggests 3 days and a 21-day filter cleaning`, a.pct > 100 && a.sug.some(x => x[0] === 'wc' && x[2] === 3) && a.sug.some(x => x[0] === 'filter' && x[2] === 21) && a.sel[0] === 10 && a.fits, JSON.stringify([a.pct, a.sug]));
    // nothing to go by: an empty tank
    await open(false); await p.evaluate(() => { for (const k of Object.keys(__S.stockCounts)) __S.stockCounts[k] = 0; __S.plantItems = []; __S.hardscapeItems = []; __R(); }); await p.waitForTimeout(300); await open(true); a = await st();
    ok(`${lang}: with no animals on screen there is no suggestion, and the chosen interval stays`, a.sug.length === 0 && a.sel[0] === 10, JSON.stringify([a.pct, a.sug, a.sel]));
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 200)); if (lang === 'ko') { await setStock('tr_oscar', 12); await open(false); await open(true); await p.evaluate(() => document.getElementById('careCard').scrollIntoView({ block: 'center' })); await p.screenshot({ path: S + '/plants/caresug.png' }); } await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`caresugtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
