// phones: the first screen shows the tank and the two main buttons; save/load and the care + view tools open on request. Desktop is unchanged.
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (w, h, lang, pre) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await c.addInitScript((pre) => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); if (pre) localStorage.setItem('aq_tools_open', pre); }, pre || '');
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message));
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(700); return p; };
  const vis = (p, ids) => p.evaluate((ids) => Object.fromEntries(ids.map(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return [id, r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden']; })), ids);
  const CARE = ['btnFeed', 'btnWaterChange', 'btnTrim', 'btnTimeOpen', 'btnPreview'], VIEW = ['btnToggleGrid', 'btnZoomIn', 'btnNatural'], SAVE = ['btnSaveLocal', 'btnLoadLocal', 'btnResetTank', 'btnAutoSave'];
  const all = (o) => Object.values(o).every(Boolean), none = (o) => Object.values(o).every(v => !v);
  for (const lang of ['ko', 'en', 'ja']) {
    const p = await open(390, 844, lang);
    ok(`${lang} phone: care, view and save buttons start folded away`, none(await vis(p, [...CARE, ...VIEW, ...SAVE])), JSON.stringify(await vis(p, [...CARE, ...VIEW, ...SAVE])));
    ok(`${lang} phone: tank status, full screen, light badge and the two main buttons stay`, all(await vis(p, ['simClock', 'btnTankInfo', 'btnFullTank', 'lightStatusBadge', 'btnMoreTools', 'btnHdrMenu', 'btnOpenLayoutShop', 'btnOpenFishShop', 'btnUndo'])), JSON.stringify(await vis(p, ['simClock', 'btnTankInfo', 'btnFullTank', 'lightStatusBadge', 'btnMoreTools', 'btnHdrMenu', 'btnOpenLayoutShop', 'btnOpenFishShop', 'btnUndo'])));
    const y = await p.evaluate(() => Math.round(document.getElementById('btnOpenLayoutShop').getBoundingClientRect().bottom));
    ok(`${lang} phone: the two main buttons are on the first screen without scrolling`, y <= 844, y);
    const fit = await p.evaluate(() => { const v = document.querySelector('.view-tools'), r = v.getBoundingClientRect(); return { wide: document.documentElement.scrollWidth > innerWidth + 1, clip: [...v.children].filter(c => c.getBoundingClientRect().right > r.right + 1).length, more: document.getElementById('btnMoreTools').textContent }; });
    ok(`${lang} phone: the tool row fits`, !fit.wide && fit.clip === 0, JSON.stringify(fit));
    if (lang === 'ko') await p.screenshot({ path: root + '/art3/compact_closed.png' });
    await p.locator('#btnMoreTools').click(); await p.waitForTimeout(250);
    ok(`${lang} phone: "care" opens the care and view tools`, all(await vis(p, [...CARE, ...VIEW])) && (await p.locator('#btnMoreTools').getAttribute('aria-expanded')) === 'true');
    if (lang === 'ko') await p.screenshot({ path: root + '/art3/compact_tools.png' });
    await p.locator('#btnFeed').click(); await p.waitForTimeout(200);
    ok(`${lang} phone: an opened care button works`, await p.evaluate(() => (__S.pellets || []).length > 0 || /먹이|Fed|餌|feed/i.test(document.getElementById('toast').textContent)));
    await p.locator('#btnHdrMenu').click(); await p.waitForTimeout(200);
    ok(`${lang} phone: ☰ opens save / load / reset`, all(await vis(p, SAVE)));
    if (lang === 'ko') await p.screenshot({ path: root + '/art3/compact_menu.png', clip: { x: 0, y: 0, width: 390, height: 260 } });
    await p.locator('#btnHdrMenu').click(); await p.locator('#btnMoreTools').click(); await p.waitForTimeout(200);
    ok(`${lang} phone: both fold away again`, none(await vis(p, [...CARE, ...SAVE])));
    ok(`${lang} phone: no page errors`, !p._errs.length, p._errs.join('|')); await p.context().close();
  }
  { const p = await open(390, 844, 'ko', '1'); ok('phone: an opened tools row is remembered next time', all(await vis(p, CARE)) && none(await vis(p, SAVE))); await p.context().close(); }
  { const p = await open(1280, 800, 'ko'); ok('desktop: everything is visible as before, no extra buttons', all(await vis(p, [...CARE, ...VIEW, ...SAVE])) && none(await vis(p, ['btnMoreTools', 'btnHdrMenu']))); await p.context().close(); }
  { const p = await open(390, 844, 'ko'); await p.locator('#btnFullTank').click(); await p.waitForTimeout(600);
    ok('phone: full screen still opens from the folded row', await p.evaluate(() => document.body.classList.contains('tank-full'))); await p.context().close(); }
  console.log(R.join('\n')); await b.close(); })();
