// English pages show US units next to metric; Korean and Japanese stay as written; nothing overflows
const { chromium } = require('playwright'); const root = process.argv[2], repo = process.argv[3];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['en', 'ko', 'ja']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __R(); }); await p.waitForTimeout(500);
    const scan = () => p.evaluate(() => ({ t: document.body.innerText, wide: document.documentElement.scrollWidth > innerWidth + 1, over: [...document.querySelectorAll('button, .kpi-value, .choice-card, .fs-chip, .gear-step')].filter(e => e.offsetParent && e.id !== 'lightStatusBadge' && e.scrollWidth > e.clientWidth + 2).map(e => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 30)).slice(0, 6) }));
    const shots = {};
    shots.home = await scan(); if (lang === 'en') await p.screenshot({ path: root + '/art3/unit_home.png', fullPage: true });
    await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(300); shots.tank = await scan(); if (lang === 'en') await p.screenshot({ path: root + '/art3/unit_tank.png', fullPage: true });
    await p.locator('[data-shop-tab="gear"]').click(); await p.waitForTimeout(300); shots.filter = await scan(); if (lang === 'en') await p.screenshot({ path: root + '/art3/unit_filter.png', fullPage: true }); await p.locator('[data-gear-step="heat"]').first().click(); await p.waitForTimeout(300); shots.heat = await scan(); if (lang === 'en') await p.screenshot({ path: root + '/art3/unit_heat.png', fullPage: true });
    await p.locator('[data-shop-tab="fish"], #btnOpenFishShop').first().click().catch(() => {}); await p.waitForTimeout(300); shots.fish = await scan();
    const all = Object.values(shots).map(s => s.t).join('\n');
    if (lang === 'en') {
      ok('en: temperatures carry °F', (all.match(/°C \(\d+(?:–\d+)?°F\)/g) || []).length >= 5, (all.match(/[\d~–]+°C \([^)]*\)/g) || []).slice(0, 4).join(' | '));
      ok('en: sizes carry inches', /cm \([\d.]+ × [\d.]+ × [\d.]+ in\)/.test(all), (all.match(/[\d ×x]+cm \([^)]*\)/g) || []).slice(0, 3).join(' | '));
      ok('en: volumes and flow carry gallons', /L \([\d.,]+ gal\)/.test(all) && /L\/h \([\d,]+ GPH\)/.test(all), (all.match(/[\d.,]+ ?L(?:\/h)? \([^)]*\)/g) || []).slice(0, 4).join(' | '));
      ok('en: nothing converted twice', !/\) \([\d.–]+ ?(?:°F|in|gal|GPH|lb)\)/.test(all) && !/°F\)[^\n]{0,3}\(\d+°F\)/.test(all));
    } else ok(`${lang}: no US units added`, !/°F|\d in\)| gal\)|GPH/.test(all));
    ok(`${lang}: no sideways scroll or clipped buttons`, Object.values(shots).every(s => !s.wide && !s.over.length), JSON.stringify(Object.fromEntries(Object.entries(shots).map(([k, s]) => [k, s.wide ? 'WIDE' : s.over]))));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  // an English guide page
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const q = await c.newPage();
  for (const f of ['en/article-temperature.html', 'en/guide.html', 'ja/article-temperature.html', 'article-temperature.html']) {
    await q.goto('file://' + repo + '/' + f); await q.waitForTimeout(500);
    const s = await q.evaluate(() => ({ f: (document.body.innerText.match(/°F/g) || []).length, c: (document.body.innerText.match(/°C/g) || []).length, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok(`${f}: ${f.startsWith('en/') ? 'every °C has its °F' : 'left as written'}`, (f.startsWith('en/') ? s.f >= s.c && s.c > 5 : s.f === 0) && !s.wide, JSON.stringify(s));
    if (f === 'en/article-temperature.html') { await q.evaluate(() => { const hs = [...document.querySelectorAll('main h2')]; hs[hs.length - 2].scrollIntoView(); }); await q.screenshot({ path: root + '/art3/unit_article.png' }); } }
  console.log(R.join('\n')); await b.close(); })();
