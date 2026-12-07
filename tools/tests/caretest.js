// r189: care notebook for the real tank.  node caretest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const url = 'file://' + S + '/sitec/site3/index.html?lang=' + lang; await p.goto(url); await p.waitForTimeout(1500);
    const st = () => p.evaluate(() => { const el = document.getElementById('careCard'); const r = el.getBoundingClientRect(); return { open: el.open, sum: el.querySelector('summary').textContent, txt: el.textContent, chips: [...el.querySelectorAll('summary .care-chip')].map(x => x.className + '|' + x.textContent), log: el.querySelectorAll('.care-log > div').length, fits: r.left >= 0 && r.right <= innerWidth + 0.5 && document.documentElement.scrollWidth <= innerWidth, store: (() => { try { return JSON.parse(localStorage.getItem('aq_care') || 'null'); } catch (_) { return 'bad'; } })(), vis: r.height > 20 }; });
    let a = await st();
    ok(`${lang}: the notebook sits folded on the home screen, with one line saying what it is for`, a.vis && !a.open && a.fits && a.chips.length === 0 && !/undefined/.test(a.txt) && a.store === null, JSON.stringify(a.sum));
    await p.click('#careCard summary'); await p.click('[data-care-done="wc"]'); a = await st();
    ok(`${lang}: "Done today" logs a water change and shows when the next one is due`, a.log === 1 && a.store.log[0].k === 'wc' && a.chips.length === 1 && /ok/.test(a.chips[0]) && /7/.test(a.chips[0]), JSON.stringify(a.chips));
    await p.click('[data-care-done="wc"]'); a = await st();
    ok(`${lang}: pressing it twice the same day does not log twice`, a.log === 1 && a.store.log.length === 1, '');
    // an old record: overdue
    await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('aq_care')); const d = new Date(Date.now() - 10 * 86400000); c.log = [{ d: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), k: 'wc' }]; localStorage.setItem('aq_care', JSON.stringify(c)); });
    await p.reload(); await p.waitForTimeout(1200); a = await st();
    ok(`${lang}: ten days after the last water change the folded card says it is 3 days overdue`, !a.open && a.chips.length === 1 && /late/.test(a.chips[0]) && /3/.test(a.chips[0]), JSON.stringify(a.chips));
    await p.click('#careCard summary'); await p.selectOption('[data-care-every="wc"]', '14'); a = await st();
    ok(`${lang}: a longer interval turns it into "4 days left", and is remembered`, a.chips.length === 1 && /ok/.test(a.chips[0]) && /4/.test(a.chips[0]) && a.store.every.wc === 14, JSON.stringify(a.chips));
    await p.fill('#careNote', 'pH 6.8 <b>NO3</b> 10'); await p.press('#careNote', 'Enter'); await p.click('[data-care-done="filter"]'); a = await st();
    ok(`${lang}: notes and filter cleaning are logged; text is shown as text`, a.log === 3 && a.store.log.some(e => e.k === 'note' && e.v === 'pH 6.8 <b>NO3</b> 10') && a.txt.includes('<b>NO3</b>') && a.chips.length === 2, JSON.stringify(a.store.log));
    // survives applying a recommended setup and a reload
    await p.evaluate(() => { __apply('beginner', false); }); await p.reload(); await p.waitForTimeout(1200); a = await st();
    ok(`${lang}: the notebook survives a new recommended setup and a reload`, a.store.log.length === 3 && a.chips.length === 2, JSON.stringify(a.chips));
    await p.click('#careCard summary'); await p.click('.care-log [data-care-del]'); a = await st();
    ok(`${lang}: an entry can be deleted`, a.store.log.length === 2 && a.log === 2 && a.fits, '');
    // broken stored data does not break the page
    await p.evaluate(() => localStorage.setItem('aq_care', '{"log":"x"')); await p.reload(); await p.waitForTimeout(1200); a = await st();
    ok(`${lang}: damaged stored data is ignored`, a.vis && a.chips.length === 0, '');
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300));
    if (lang === 'ko') { await p.evaluate(() => { const d = new Date(Date.now() - 9 * 86400000); const f = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); localStorage.setItem('aq_care', JSON.stringify({ log: [{ d: f(new Date()), k: 'note', v: 'pH 6.8, NO₃ 10' }, { d: f(d), k: 'wc' }, { d: f(new Date(Date.now() - 20 * 86400000)), k: 'filter' }], every: {} })); }); await p.reload(); await p.waitForTimeout(1200); await p.click('#careCard summary'); await p.locator('#careCard').screenshot({ path: S + '/plants/care.png' }); }
    await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`caretest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
