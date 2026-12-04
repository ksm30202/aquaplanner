const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = [];
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); document.querySelector('[data-preset-open]').click(); }); await p.waitForTimeout(300);
    await p.locator('[data-preset-group="turtle"]').click(); await p.waitForTimeout(300);
    const t = await p.evaluate(() => { const e = document.querySelector('.ps-legal'); e?.scrollIntoView({ block: 'center' }); return e ? e.textContent : null; });
    const want = { ko: /생태계교란/, en: /EU.*Trachemys scripta/, ja: /条件付特定外来生物/ }[lang], not = { ko: /xx/, en: /Korea/, ja: /韓国/ }[lang];
    R.push(`${t && want.test(t) && !not.test(t) && !errs.length ? 'PASS' : 'FAIL'} ${lang}: turtle notice follows the language's own rules :: ${t}`);
    await p.screenshot({ path: root + '/art3/legal_' + lang + '.png' }); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
