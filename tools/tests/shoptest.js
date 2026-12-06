// phones: a taller tank window; in the layout shop the status line steps aside and the preset invitation is one line once the tank has something in it
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (w, h, lang, empty) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message));
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate((empty) => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); if (empty) { __S.plantItems = []; __S.hardscapeItems = []; } __S.simHour = 13; __S.setupClockH = 0; __R(); }, empty); await p.waitForTimeout(600); return p; };
  const q = (p) => p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), t: e.textContent.trim() }; };
    return { cv: g('#aquariumCanvas'), st: g('.tank-status'), ban: g('#btnShopPreset'), slim: document.getElementById('btnShopPreset').classList.contains('ps-slim'), photo: g('#btnPhoto'), col: g('#btnCollapseTank'), wide: document.documentElement.scrollWidth > innerWidth + 1,
      colFs: getComputedStyle(document.getElementById('btnCollapseTank')).fontSize, tabsTop: Math.round(document.getElementById('shopTabs').getBoundingClientRect().top) }; });
  for (const lang of ['ko', 'en', 'ja']) {
    const p = await open(390, 844, lang); let s = await q(p);
    ok(`${lang} phone home: taller tank window`, s.cv.h >= 280 && s.cv.h <= 300, s.cv.h);
    ok(`${lang} phone home: status line is folded away with the simulation tools`, s.st.h === 0);
    const row = await p.evaluate(() => { const vt = document.querySelector('.view-tools'), r = (id) => document.getElementById(id).getBoundingClientRect(), v = vt.getBoundingClientRect(); const ids = ['btnUndo', 'btnRedo', 'btnCollapseTank', 'lightStatusBadge', 'btnFullTank', 'btnMoreTools'];
      return { inRow: ids.every(id => { const b = r(id); return b.width > 0 && b.top >= v.top - 1 && b.bottom <= v.bottom + 1 && b.right <= v.right + 1; }), order: ids.map(id => Math.round(r(id).left)), photo: r('btnPhoto').width, head: document.querySelector('.pinned-tank-head').getBoundingClientRect().height,
        gap: Math.round(document.querySelector('.canvas-shell').getBoundingClientRect().top - document.querySelector('header, .app-header, .topbar')?.getBoundingClientRect().bottom), short: document.getElementById('lightStatusBadge').dataset.short, badgeW: Math.round(r('lightStatusBadge').width), hintW: Math.round(document.querySelector('.view-tools .canvas-hint').getBoundingClientRect().width) }; });
    ok(`${lang} phone: undo, redo, collapse, light, full screen and the tools button share the row under the tank, in that order`, row.inRow && row.order.every((x, i, a) => !i || x > a[i - 1]), JSON.stringify(row.order));
    ok(`${lang} phone: nothing is left above the tank and photo is folded away`, row.head === 0 && row.photo === 0, JSON.stringify([row.head, row.photo, row.gap]));
    ok(`${lang} phone: the light badge uses its short form and is not cut off`, /^☀️ \d+%$/.test(row.short) && row.badgeW <= row.hintW, JSON.stringify([row.short, row.badgeW, row.hintW]));
    const n0 = await p.evaluate(() => __S.plantItems.length); await p.evaluate(() => { __S.selectedUid = null; }); const dis = await p.locator('#btnUndo').isDisabled();
    if (!dis) { await p.locator('#btnUndo').click(); await p.waitForTimeout(300); await p.locator('#btnRedo').click(); await p.waitForTimeout(300); }
    ok(`${lang} phone: undo then redo work from the row`, !dis && (await p.evaluate(() => __S.plantItems.length)) === n0, dis);
    await p.locator('#btnMoreTools').click(); await p.waitForTimeout(200);
    const ph = await p.evaluate(() => { const r = document.getElementById('btnPhoto').getBoundingClientRect(); return [Math.round(r.width), document.documentElement.scrollWidth > innerWidth + 1]; });
    ok(`${lang} phone: photo appears with the opened tools, nothing sticks out`, ph[0] >= 28 && !ph[1], JSON.stringify(ph)); await p.locator('#btnMoreTools').click(); await p.waitForTimeout(200);
    await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(500); s = await q(p);
    ok(`${lang} phone shop: status line steps aside`, s.st.h === 0, s.st.h);
    ok(`${lang} phone shop: preset invitation is one slim line`, s.slim && s.ban.h > 0 && s.ban.h <= 34, JSON.stringify(s.ban));
    ok(`${lang} phone shop: tabs are on the first screen, nothing sticks out sideways`, s.tabsTop < 600 && !s.wide, s.tabsTop);
    await p.locator('#btnShopPreset').click(); await p.waitForTimeout(400);
    ok(`${lang} phone shop: the slim line still opens the recommended setups`, await p.evaluate(() => !!document.querySelector('[data-preset], [data-preset-id], .ps-card')), '');
    ok(`${lang} phone: no page errors`, !p._errs.length, p._errs.join('|')); await p.context().close();
  }
  { const p = await open(390, 844, 'ko', true); await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(500); const s = await q(p);
    ok('empty tank: the full invitation is shown', !s.slim && /막막/.test(s.ban.t), s.ban.t.slice(0, 20)); await p.context().close(); }
  { const p = await open(390, 844, 'ko'); await p.locator('#btnCollapseTank').click(); await p.waitForTimeout(400); const s = await q(p);
    ok('collapsed tank: the window is closed and the pin stays in the row', s.cv.h === 0 && s.col.w >= 28, JSON.stringify([s.cv.h, s.col.w]));
    await p.locator('#btnCollapseTank').click(); await p.waitForTimeout(400); ok('collapsed tank: the pin opens it again', (await q(p)).cv.h >= 280); await p.context().close(); }
  { const p = await open(390, 844, 'ko'); await p.setViewportSize({ width: 1100, height: 800 }); await p.waitForTimeout(400);
    const back = await p.evaluate(() => ['btnUndo', 'btnRedo', 'btnPhoto', 'btnCollapseTank'].every(id => document.getElementById(id).parentElement.classList.contains('head-tools') && !document.getElementById(id).classList.contains('vt-btn')) && document.querySelector('.head-tools').children[2].id === 'btnPhoto');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); const again = await p.evaluate(() => document.getElementById('btnUndo').parentElement.classList.contains('view-tools'));
    ok('turning the phone / widening the window puts the buttons back above the tank, and narrowing returns them', back && again, back + '/' + again); await p.context().close(); }
  { const p = await open(375, 667, 'ko'); const s = await q(p); const y = await p.evaluate(() => Math.round(document.getElementById('btnOpenLayoutShop').getBoundingClientRect().top));
    ok('small phone: window scales down and the main buttons still start on the first screen', s.cv.h >= 195 && s.cv.h <= 235 && y < 667, s.cv.h + ' ' + y); await p.context().close(); }
  { const p = await open(1280, 800, 'ko'); let s = await q(p); const h0 = s.cv.h; await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(500); s = await q(p);
    ok('desktop: labels and window unchanged, status line folded with the simulation tools', s.st.h === 0 && s.photo.w > 50 && h0 > 300 && await p.evaluate(() => document.getElementById('btnUndo').parentElement.classList.contains('head-tools') && !document.getElementById('lightStatusBadge').matches('.x') && (getComputedStyle(document.getElementById('lightStatusBadge')).fontSize !== '0px' || getComputedStyle(document.getElementById('lightStatusBadge'), '::after').content.length > 4)), JSON.stringify([s.st.h, s.photo.w, h0])); await p.context().close(); }
  console.log(R.join('\n')); await b.close(); })();
