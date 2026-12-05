// phones: "in my tank" is one line with counts; the chips open on tap and the choice is remembered. Desktop always shows the list.
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (w, h, lang, pre) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript((pre) => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); if (pre) localStorage.setItem('aq_stock_open', pre); }, pre || '');
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message));
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(600); return p; };
  const q = (p) => p.evaluate(() => { const box = document.getElementById('homeStock'), r = box.getBoundingClientRect(); const chips = [...box.querySelectorAll('.pa-chip')].filter(c => c.getBoundingClientRect().height > 0).length;
    const t = box.querySelector('[data-hs-toggle]'), sum = box.querySelector('.hs-sum'), share = box.querySelector('[data-share-open]').getBoundingClientRect();
    return { h: Math.round(r.height), chips, exp: t.getAttribute('aria-expanded'), sum: sum.getBoundingClientRect().width > 0 ? sum.textContent : '', share: share.width > 0 && share.right <= innerWidth, caret: box.querySelector('.hs-caret').getBoundingClientRect().width > 0,
      wide: document.documentElement.scrollWidth > innerWidth + 1, nFish: Object.values(__S.stockCounts).reduce((a, n) => a + n, 0), nP: __S.plantItems.length, nH: __S.hardscapeItems.length }; });
  for (const lang of ['ko', 'en', 'ja']) {
    const p = await open(390, 844, lang); let s = await q(p);
    ok(`${lang} phone: starts as one line, no chips`, s.chips === 0 && s.h <= 80 && s.exp === 'false', JSON.stringify([s.chips, s.h]));
    ok(`${lang} phone: the line shows the real counts`, s.sum === `🐟 ${s.nFish} · 🌿 ${s.nP} · 🪨 ${s.nH}`, s.sum);
    ok(`${lang} phone: share stays reachable, nothing sticks out`, s.share && !s.wide && s.caret);
    await p.locator('[data-hs-toggle]').click(); await p.waitForTimeout(300); s = await q(p);
    ok(`${lang} phone: a tap opens the list`, s.chips >= 5 && s.exp === 'true' && s.sum === '', JSON.stringify([s.chips, s.exp]));
    const n0 = s.nFish; await p.locator('#homeStock [data-fish-delta="1"]').first().click(); await p.waitForTimeout(300); s = await q(p);
    ok(`${lang} phone: + in the opened list still adds a fish and the list stays open`, s.nFish === n0 + 1 && s.chips >= 5, s.nFish);
    await p.locator('[data-hs-toggle]').click(); await p.waitForTimeout(300); s = await q(p);
    ok(`${lang} phone: a second tap closes it, with the new count`, s.chips === 0 && s.sum.startsWith(`🐟 ${n0 + 1}`), s.sum);
    ok(`${lang} phone: no page errors`, !p._errs.length, p._errs.join('|')); await p.context().close();
  }
  { const p = await open(390, 844, 'ko', '1'); const s = await q(p); ok('phone: an opened list is remembered next time', s.chips >= 5 && s.exp === 'true'); await p.context().close(); }
  { const p = await open(390, 844, 'ko'); await p.evaluate(() => { __S.stockCounts = {}; __R(); }); await p.waitForTimeout(300); const s = await q(p); ok('phone: a tank without fish leaves the fish count out', s.sum === `🌿 ${s.nP} · 🪨 ${s.nH}`, s.sum); await p.context().close(); }
  { const p = await open(1280, 800, 'ko'); let s = await q(p); const c0 = s.chips; await p.locator('[data-hs-toggle]').click({ force: true }).catch(() => {}); await p.waitForTimeout(300); s = await q(p);
    ok('desktop: the list is always shown, no caret or counts line', c0 >= 5 && s.chips >= 5 && !s.caret && s.sum === '', JSON.stringify([c0, s.chips, s.caret])); await p.context().close(); }
  console.log(R.join('\n')); await b.close(); })();
