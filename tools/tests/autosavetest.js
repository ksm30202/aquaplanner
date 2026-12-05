// auto-save: on by default for a browser with nothing saved; a browser holding a hand-saved setup keeps it off; the choice sticks.  Run through httprun.js.
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const url = (lang) => 'file://' + root + '/sitec/site3/index.html?lang=' + lang;
  const ls = (p) => p.evaluate(() => ({ auto: localStorage.getItem('aq_autosave'), save: localStorage.getItem('aquarium_sim_save_v2'), told: localStorage.getItem('aq_autosave_told'), btn: document.getElementById('btnAutoSave').getAttribute('aria-pressed'), toast: document.getElementById('toast').textContent }));
  for (const lang of ['ko', 'en', 'ja']) {
    // 1) a new visitor
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url(lang)); await p.waitForTimeout(900); let s = await ls(p);
    ok(`${lang} new visitor: auto-save is on and the button says so`, s.auto === '1' && s.btn === 'true', JSON.stringify([s.auto, s.btn]));
    await p.waitForTimeout(4500); s = await ls(p);
    ok(`${lang} new visitor: an empty tank is not written`, s.save === null && s.told === null, String(s.save).slice(0, 30));
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __R(); }); await p.waitForTimeout(5200); s = await ls(p);
    ok(`${lang} new visitor: once something is in the tank it is saved without pressing anything`, !!s.save && JSON.parse(s.save).plantItems.length > 0);
    ok(`${lang} new visitor: told once that it is saving here`, s.told === '1' && /자동 저장|Auto-saving|自動保存/.test(s.toast), s.toast.slice(0, 40));
    const n = await p.evaluate(() => __S.plantItems.length);
    await p.reload(); await p.waitForTimeout(1200);
    ok(`${lang} new visitor: after closing and coming back the tank is still there`, (await p.evaluate(() => __S.plantItems.length)) === n && n > 0, n);
    await p.evaluate(() => { __S.plantItems.push({ uid: 'zz', id: 'pl_crypto', size: 'M', nx: 0.5, ny: 0.88 }); __R(); }); await p.waitForTimeout(5200); s = await ls(p);
    ok(`${lang} new visitor: the notice is not repeated`, !/자동 저장 중|Auto-saving|自動保存中/.test(s.toast), s.toast.slice(0, 40));
    // turning it off sticks
    await p.evaluate(() => { document.body.classList.add('hdr-open'); }); await p.locator('#btnAutoSave').click(); await p.waitForTimeout(300);
    const saved = (await ls(p)).save;
    await p.evaluate(() => { __S.plantItems = __S.plantItems.slice(0, 1); __R(); }); await p.waitForTimeout(5200); s = await ls(p);
    ok(`${lang}: turned off by hand: nothing more is written`, s.auto === '0' && s.save === saved && s.btn === 'false');
    await p.reload(); await p.waitForTimeout(1200); s = await ls(p);
    ok(`${lang}: and it is still off next time`, s.auto === '0' && s.btn === 'false');
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
    // 2) a browser that already holds a hand-saved setup and never chose
    const c2 = await b.newContext({ viewport: { width: 1280, height: 800 } }); await c2.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    const q = await c2.newPage(); await q.goto(url(lang)); await q.waitForTimeout(800);
    await q.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __R(); __save(); localStorage.removeItem('aq_autosave'); localStorage.removeItem('aq_autosave_auto'); localStorage.removeItem('aq_autosave_told'); });
    const keep = (await ls(q)).save; await q.reload(); await q.waitForTimeout(1200); s = await ls(q);
    ok(`${lang} returning visitor with a saved setup: auto-save stays off`, s.auto === '0' && s.btn === 'false', s.auto);
    await q.evaluate(() => { __apply('beginner'); __R(); }); await q.waitForTimeout(5200); s = await ls(q);
    ok(`${lang} returning visitor: trying another setup does not overwrite the saved one`, s.save === keep && s.told === null);
    await c2.close();
  }
  console.log(R.join('\n')); await b.close(); })();
