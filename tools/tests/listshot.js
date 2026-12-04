// the "what this tank needs" list: opens from home, groups and counts the tank's contents, links to a shopping search per language, copies as text
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, host] of [['ko', 'search.shopping.naver.com'], ['en', 'www.amazon.com'], ['ja', 'www.amazon.co.jp']]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __R(); }); await p.waitForTimeout(400);
    await p.locator('#btnHomeList').scrollIntoViewIfNeeded(); await p.locator('#btnHomeList').click(); await p.waitForTimeout(300);
    const s = await p.evaluate(() => ({ open: document.getElementById('listModal').classList.contains('open'), groups: [...document.querySelectorAll('#listBody h4')].map(h => h.textContent), rows: [...document.querySelectorAll('#listBody .buy-row')].map(r => r.querySelector('.nm').textContent + ' ' + r.querySelector('.qty').textContent), hrefs: [...document.querySelectorAll('#listBody .buy-row a')].map(a => a.href), stock: Object.values(__S.stockCounts).filter(n => n > 0).length, hs: new Set(__S.hardscapeItems.map(h => h.id)).size, pl: new Set(__S.plantItems.map(h => h.id)).size, text: document.getElementById('listModal')._text }));
    ok(`${lang}: opens with tank, substrate, equipment, hardscape, plants and livestock`, s.open && s.groups.length === 6, JSON.stringify(s.groups));
    ok(`${lang}: one row per kind of item`, s.rows.length >= 2 + s.hs + s.pl + s.stock && s.rows.every(r => !/undefined|NaN|\(|（/.test(r.replace(/ \([\d.,–× ]+ ?(?:°F|in|gal|GPH|lb)\)/g, '')))   /* English rows carry US units in brackets */, JSON.stringify(s.rows.slice(0, 12)));
    ok(`${lang}: every row searches ${host}`, s.hrefs.length === s.rows.length && s.hrefs.every(h => new URL(h).host === host && new URL(h).search.length > 6), s.hrefs[2]);
    if (lang === 'ko') await p.screenshot({ path: root + '/art3/list_ko.png' });
    await p.locator('[data-list-act="copy"]').click(); await p.waitForTimeout(200);
    const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => null);
    ok(`${lang}: copies the list as text`, clip === null ? s.text.split('\n').length > 8 : clip === s.text, (clip || s.text).split('\n').slice(0, 4).join(' / '));
    await p.locator('[data-list-act="close"]').click(); ok(`${lang}: closes`, !(await p.evaluate(() => document.getElementById('listModal').classList.contains('open'))));
    // an empty tank still lists the tank itself
    await p.evaluate(() => { __S.hardscapeItems = []; __S.plantItems = []; __S.stockCounts = {}; __R(); document.getElementById('btnHomeList').click(); }); await p.waitForTimeout(200);
    ok(`${lang}: empty tank lists the tank and equipment only`, await p.evaluate(() => document.querySelectorAll('#listBody h4').length) <= 3);
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
