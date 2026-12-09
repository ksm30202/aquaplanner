// r238: livestock list order, picked item let go on the livestock list, guide shortcuts in the phone menu, fading top menu on content pages
const { chromium, devices } = require('playwright'); const path = require('path'); const S = process.argv[2], R = '/home/user/aquaplanner';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) {
    const c = await b.newContext({ ...devices['iPhone 13'] }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=' + lang); await p.waitForTimeout(1500);
    // the guide shortcuts: hidden until ☰, then shown, in this language
    const vis = (id) => p.evaluate((id) => { const e = document.getElementById(id); return !!e && e.offsetParent !== null; }, id);
    ok(!(await vis('lnkHdrGuide')), lang + ': guide shortcut hidden while the menu is closed');
    await p.click('#btnHdrMenu'); await p.waitForTimeout(300);
    const h = await p.evaluate(() => ['lnkHdrGuide', 'lnkHdrArticles'].map(id => { const e = document.getElementById(id); return [e.offsetParent !== null, e.getAttribute('href'), e.textContent]; }));
    const dir = lang === 'ko' ? '' : lang + '/';
    ok(h[0][0] && h[1][0] && h[0][1] === dir + 'guide.html' && h[1][1] === dir + 'articles.html', lang + ': ☰ shows the guide and articles in this language ' + JSON.stringify(h));
    await p.click('#btnHdrMenu'); await p.waitForTimeout(200);
    // a picked stone, then Add livestock: the card goes away
    await p.evaluate(() => { __apply('beginner'); }); await p.waitForTimeout(500);
    await p.evaluate(() => { __S.selectedUid = __S.hardscapeItems[0].uid; __rsb(); }); await p.waitForTimeout(300);
    const dockOn = () => p.evaluate(() => { const d = document.getElementById('selDock'); if (!d || getComputedStyle(d).display === 'none') return false; const bar = d.querySelector('.sel-bar'); return !!bar && getComputedStyle(bar).display !== 'none' && !bar.hidden && bar.getBoundingClientRect().height > 20; });
    ok(await dockOn(), lang + ': the picked stone shows its card');
    await p.evaluate(() => document.getElementById('btnOpenFishShop')?.click() ?? [...document.querySelectorAll('button')].find(x => /생물 추가|Add Livestock|生体追加/.test(x.textContent))?.click()); await p.waitForTimeout(700);
    ok(await p.evaluate(() => __S.mainTab === 'fish') && !(await dockOn()) && (await p.evaluate(() => !__S.selectedUid)), lang + ': on the livestock list the picked item is let go, its card is gone');
    // order: in the tank, then ok, warn, bad
    const ranks = await p.evaluate(() => { const rows = [...document.querySelectorAll('#catalogList .catalog-item')]; return rows.map(r => r.classList.contains('has-count') ? 0 : r.querySelector('.compat-ok, [class*="ok"]') && !r.classList.contains('compat-bad') ? 1 : r.classList.contains('compat-bad') ? 3 : 2); });
    const lvl = await p.evaluate(() => { const st = __S.stockCounts; return __SP.map(sp => ({ id: sp.id, n: st[sp.id] || 0, l: __compat(sp).level })); });
    const listIds = await p.evaluate(() => [...document.querySelectorAll('#catalogList .catalog-item')].map(r => r.dataset.detailId));
    const rk = (id) => { const x = lvl.find(q => q.id === id); return x.n > 0 ? 0 : ({ ok: 1, warn: 2, bad: 3 })[x.l]; };
    const seq = listIds.map(rk); const sorted = seq.every((v, i) => i === 0 || seq[i - 1] <= v);
    ok(listIds.length >= 10 && sorted && seq[0] === 0, lang + ': livestock list goes in the tank → good → caution → not recommended ' + seq.join(''));
    ok(errs.length === 0, lang + ': no page errors ' + errs.join('|')); await c.close();
  }
  // r239: the home "🎯 추천 세팅" banner hides while the example bar (which has its own 🎯 button) shows
  { const c = await b.newContext({ ...devices['iPhone 13'] }); const p = await c.newPage(); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
    await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=ko'); await p.waitForTimeout(1500);
    const vis = () => p.evaluate(() => { const e = document.getElementById('exampleBar'), h = document.getElementById('btnHomePreset'); return { ex: !!e && !e.hidden, hp: !!h && getComputedStyle(h).display !== 'none' }; });
    const v1 = await vis(); ok(v1.ex && !v1.hp, 'example tank: one 🎯 entry (bar), the home banner is hidden ' + JSON.stringify(v1));
    await p.click('#btnOpenLayoutShop'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => getComputedStyle(document.getElementById('btnShopPreset')).display === 'none'), 'example tank: the layout list has no second 🎯 banner either');
    // a tapped icon-only button shows its meaning (touch has no hover)
    await p.locator('#btnShopBack').click(); await p.waitForTimeout(400);
    await p.evaluate(() => { __S.selectedUid = __S.hardscapeItems[0].uid; __rsb(); }); await p.waitForTimeout(400);
    await p.locator('[data-sel-act="rotr"]').tap(); await p.waitForTimeout(250);
    const tip = await p.evaluate(() => { const t = document.querySelector('.touch-tip'); if (!t) return null; const r = t.getBoundingClientRect(), b = document.querySelector('[data-sel-act="rotr"]').getBoundingClientRect(); return { txt: t.textContent, on: t.classList.contains('on'), above: r.bottom <= b.top + 1, inView: r.left >= 0 && r.right <= innerWidth }; });
    ok(tip && tip.on && /15°/.test(tip.txt) && tip.above && tip.inView, 'tap ⟳: its meaning shows above it ' + JSON.stringify(tip));
    await p.waitForTimeout(1700); ok(await p.evaluate(() => !document.querySelector('.touch-tip.on')), 'the tap label goes away by itself');
    await p.locator('#btnZoomIn, [data-sel-act="close"]').first().tap().catch(() => {});
    await p.evaluate(() => { __S.selectedUid = null; __rsb(); });
    await p.click('#exampleBar [data-ex="diy"]'); await p.waitForTimeout(600);
    await p.evaluate(() => { if (typeof closeShop === 'function') closeShop(); }); await p.waitForTimeout(300);
    const v2 = await vis(); ok(!v2.ex && await p.evaluate(() => document.getElementById('btnHomePreset').classList.contains('ex-dup')) === false, 'own tank: the example bar goes and the banner is no longer suppressed ' + JSON.stringify(v2));
    await c.close(); }
  // r239: the first-visit intro is about 2.6 s, not 4 s+
  // a real-browser name, since bots and headless browsers skip the intro
  { const c = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36' });   const p = await c.newPage(); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
    const t0 = Date.now(); await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=ko');
    await p.waitForFunction(() => { const sp = document.getElementById('introSplash'); return !sp || sp.classList.contains('out'); }, null, { timeout: 9000 });
    const dt = Date.now() - t0; ok(dt >= 2400 && dt < 3900, 'intro ends after about 2.6 s (' + dt + ' ms)'); await c.close(); }
  // wide screen: the header stays as it was (no shortcuts there)
  { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); const p = await c.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=ko'); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => getComputedStyle(document.getElementById('lnkHdrGuide')).display === 'none'), 'wide screen: no shortcut in the header'); await c.close(); }
  // content pages: the top menu fades at its right edge and its last link can be scrolled fully into view
  for (const f of ['guide.html', 'en/fish-guppy.html', 'ja/article-cycle.html']) {
    const c = await b.newContext({ ...devices['iPhone 13'] }); await c.route(u => !u.href.startsWith('file:'), r => r.abort()); const p = await c.newPage();
    await p.goto('file://' + path.join(R, f)); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const n = document.querySelector('header.site nav'); const m = getComputedStyle(n).maskImage || getComputedStyle(n).webkitMaskImage; n.scrollLeft = 9999; const last = n.querySelector('a:last-of-type').getBoundingClientRect(), nr = n.getBoundingClientRect();
      return { m, over: n.scrollWidth > n.clientWidth, lastIn: last.right <= nr.right - 20 }; });
    ok(/gradient/.test(r.m) && r.over && r.lastIn, f + ': top menu fades at the edge and the last link scrolls fully clear of the fade ' + JSON.stringify(r)); await c.close(); }
  await b.close(); console.log(`uxfixtest pass=${pass} fail=${fail}`); })();
