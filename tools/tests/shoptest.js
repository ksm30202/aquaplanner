// phones: a taller tank window; in the layout shop the status line steps aside and the preset invitation is one line once the tank has something in it
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (w, h, lang, empty) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message));
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate((empty) => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); if (empty) { __S.plantItems = []; __S.hardscapeItems = []; } __S.simHour = 13; __R(); }, empty); await p.waitForTimeout(600); return p; };
  const q = (p) => p.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), t: e.textContent.trim() }; };
    return { cv: g('#aquariumCanvas'), st: g('.tank-status'), ban: g('#btnShopPreset'), slim: document.getElementById('btnShopPreset').classList.contains('ps-slim'), photo: g('#btnPhoto'), col: g('#btnCollapseTank'), wide: document.documentElement.scrollWidth > innerWidth + 1,
      colFs: getComputedStyle(document.getElementById('btnCollapseTank')).fontSize, tabsTop: Math.round(document.getElementById('shopTabs').getBoundingClientRect().top) }; });
  for (const lang of ['ko', 'en', 'ja']) {
    const p = await open(390, 844, lang); let s = await q(p);
    ok(`${lang} phone home: taller tank window`, s.cv.h >= 280 && s.cv.h <= 300, s.cv.h);
    ok(`${lang} phone home: status line stays on the home screen`, s.st.h > 0);
    ok(`${lang} phone: photo and collapse are icon-sized`, s.photo.w <= 48 && s.col.w <= 48 && s.photo.w >= 30, s.photo.w + '/' + s.col.w);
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
    ok('collapsed tank: the button says "expand" in words and the window is closed', s.cv.h === 0 && parseFloat(s.colFs) > 8 && /펼치기/.test(s.col.t), JSON.stringify([s.cv.h, s.colFs, s.col.t])); await p.context().close(); }
  { const p = await open(375, 667, 'ko'); const s = await q(p); const y = await p.evaluate(() => Math.round(document.getElementById('btnOpenLayoutShop').getBoundingClientRect().top));
    ok('small phone: window scales down and the main buttons still start on the first screen', s.cv.h >= 195 && s.cv.h <= 235 && y < 667, s.cv.h + ' ' + y); await p.context().close(); }
  { const p = await open(1280, 800, 'ko'); let s = await q(p); const h0 = s.cv.h; await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(500); s = await q(p);
    ok('desktop: labels, status line and window unchanged', s.st.h > 0 && s.photo.w > 50 && h0 > 300, JSON.stringify([s.st.h, s.photo.w, h0])); await p.context().close(); }
  console.log(R.join('\n')); await b.close(); })();
