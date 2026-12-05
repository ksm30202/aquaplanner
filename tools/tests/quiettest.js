// an empty tank shows no status line / care buttons / time panels; the layout list only badges what needs a look
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site] of [['ko', 1280, 800, '/sitev/site3'], ['en', 390, 844, '/sitec/site3'], ['ja', 1280, 800, '/site3']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_tools_open', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(900);
    const vis = () => p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      return { status: v('.tank-status'), feed: v('#btnFeed'), water: v('#btnWaterChange'), time: v('#btnTimeOpen'), full: v('#btnFullTank'), layout: v('#btnOpenLayoutShop'), fish: v('#btnOpenFishShop'), canvas: v('#aquariumCanvas'), cls: document.body.classList.contains('tank-empty') }; });
    let s = await vis();
    ok(`${lang}: while the start card waits, the tank has no status line or care buttons`, !s.status && !s.feed && s.canvas, JSON.stringify(s));
    await p.locator('[data-start="close"]').click(); await p.waitForTimeout(400); s = await vis();
    ok(`${lang}: card closed, tank still empty: status line and care buttons stay away`, s.cls && !s.status && !s.feed && !s.water && !s.time, JSON.stringify(s));
    ok(`${lang}: the tank, full screen and the two main buttons are there`, s.canvas && s.full && s.layout && s.fish, JSON.stringify(s));
    await p.evaluate(() => { __S.plantItems.push({ uid: 'x1', id: 'pl_crypto', size: 'M', nx: 0.5, ny: 0.88 }); __S.plantCounts = { pl_crypto: 1 }; __R(); }); await p.waitForTimeout(400); s = await vis();
    ok(`${lang}: one plant in: status line and care buttons appear`, !s.cls && s.status && s.feed && s.water && s.time, JSON.stringify(s));
    await p.evaluate(() => { __S.plantItems = []; __S.plantCounts = {}; __S.selectedUid = null; __R(); }); await p.waitForTimeout(400); s = await vis();
    ok(`${lang}: emptied again: they go away again`, s.cls && !s.status && !s.feed, JSON.stringify(s));
    await p.evaluate(() => { __S.stockCounts = { zebra_danio: 3 }; __R(); }); await p.waitForTimeout(400); s = await vis();
    ok(`${lang}: fish alone also count as "something in the tank"`, !s.cls && s.status && s.feed, JSON.stringify(s));
    // layout list
    await p.evaluate(() => { __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(400);
    await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(400); await p.locator('[data-shop-tab="layout"]').click(); await p.waitForTimeout(700);
    const walk = async () => { const out = { cards: 0, ok: 0, warn: 0, bad: 0, mismatch: 0 };
      for (let page = 0; page < 12; page++) {
        const r = await p.evaluate(() => { const cs = [...document.querySelectorAll('#catalogList .catalog-item')]; let ok = 0, warn = 0, bad = 0, mm = 0;
          cs.forEach(c => { const kind = c.dataset.detailKind, id = c.dataset.detailId, lvl = window.__fit ? __fit(kind, id, (__S.pickSize || {})[id] || 'M').level : null, bd = c.querySelector('.compat-badge');
            if (bd?.classList.contains('ok')) ok++; if (bd?.classList.contains('warn')) warn++; if (bd?.classList.contains('bad')) bad++;
            if (lvl && ((lvl === 'ok') !== !bd || (bd && !bd.classList.contains(lvl)))) mm++; });
          const next = [...document.querySelectorAll('#catalogPager button')].find(x => x.textContent.trim() === '›' && !x.disabled); if (next) next.click();
          return { n: cs.length, ok, warn, bad, mm, more: !!next }; });
        out.cards += r.n; out.ok += r.ok; out.warn += r.warn; out.bad += r.bad; out.mismatch += r.mm; if (!r.more) break; await p.waitForTimeout(350); }
      return out; };
    const all = await walk();
    ok(`${lang}: no "fits" badge on any card in the whole layout list`, all.cards >= 80 && all.ok === 0, JSON.stringify(all));
    ok(`${lang}: every card's badge matches its fit (none when it fits, the level when it does not)`, all.mismatch === 0, JSON.stringify(all));
    // a tiny tank makes big pieces a problem: those keep their badge
    await p.evaluate(() => { const first = [...document.querySelectorAll('#catalogPager button')].find(x => x.textContent.trim() === '1'); first?.click(); });
    await p.evaluate(() => { __S.pickSize = {}; ['dw_branch', 'dw_mangrove', 'dw_log', 'dw_bonsai', 'dw_spider', 'dw_arch'].forEach(id => { __S.pickSize[id] = 'L'; }); __S.tankPresetId = 'custom'; __S.customW = 20; __S.customD = 20; __S.customH = 20; __R(true); }); await p.waitForTimeout(500);
    const flagged = await p.evaluate(() => ({ warnOrBad: document.querySelectorAll('#catalogList .compat-badge.warn, #catalogList .compat-badge.bad').length, ok: document.querySelectorAll('#catalogList .compat-badge.ok').length, has: true }));
    if (flagged.has) ok(`${lang}: in a 20 cm cube, oversized wood keeps its warning badge`, flagged.warnOrBad >= 1 && flagged.ok === 0, JSON.stringify(flagged));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
