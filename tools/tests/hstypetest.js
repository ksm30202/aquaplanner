// r228: the four new hardscape pieces can be added from the catalogue, drawn, sized and listed, in every language
const { chromium } = require('playwright'); const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const IDS = ['dw_redmoor', 'dw_manzanita', 'dw_cholla', 'st_petrified'];
(async () => { const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) {
    const c = await b.newContext({ viewport: { width: 1300, height: 900 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    await p.goto('file://' + S + '/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    await p.evaluate(() => { __apply('advanced_wildbetta'); __S.hardscapeItems = []; __S.plantItems = []; __R(); document.getElementById('btnOpenLayoutShop').click(); });
    await p.waitForTimeout(500); await p.evaluate(() => { __S.mainTab = 'layout'; __R(); }); await p.waitForTimeout(500);
    for (const id of IDS) {
      await p.evaluate((id) => { __S.layoutCat = id.startsWith('st_') ? 'stone' : 'wood'; __R(); }, id); await p.waitForTimeout(200);
      const btn = p.locator(`button[data-layout-delta="1"][data-layout-id="${id}"]`).first();
      ok(await btn.count() === 1, lang + ' ' + id + ' has a + button');
      await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(500);
      const n = await p.evaluate((id) => { const cv = document.querySelector(`canvas.item-thumb[data-thumb-id="${id}"]`); if (!cv) return -1; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; }, id);
      ok(n > 300, lang + ' ' + id + ' thumbnail drawn (' + n + ')');
    }
    await p.evaluate(() => { __S.layoutCat = 'hard'; __R(); }); await p.waitForTimeout(600);
    for (const id of IDS) { await p.evaluate((id) => document.querySelector(`canvas.item-thumb[data-thumb-id="${id}"]`)?.scrollIntoView({ block: 'center' }), id); await p.waitForTimeout(400); }
    const r = await p.evaluate((IDS) => { __scene && __scene(); const items = __S.hardscapeItems.map(i => i.id); const B = __S._itemBounds || [];
      const thumbs = IDS.map(id => { document.querySelector(`canvas.item-thumb[data-thumb-id="${id}"]`)?.scrollIntoView(); const cv = document.querySelector(`canvas.item-thumb[data-thumb-id="${id}"]`); if (!cv) return -1; const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n; });
      const names = IDS.map(id => { const d = __HS.find(h => h.id === id); return d && d.name && d.desc && Object.keys(d.name).length === 3 && Object.keys(d.desc).length === 3; });
      const lab = __S.hardscapeItems.map(it => (B.find(q => q.uid === it.uid) || {}).label || '');
      return { items, thumbs, names, lab, n: __HS.length, uniq: new Set(__HS.map(h => h.id)).size }; }, IDS);
    for (const id of IDS) ok(r.items.includes(id), lang + ' ' + id + ' added to the tank');
    r.names.forEach((v, i) => ok(v, lang + ' ' + IDS[i] + ' has ko/en/ja name and desc'));
    r.lab.forEach((l, i) => ok(/\d+(\.\d)?×\d+(\.\d)?cm/.test(l), lang + ' size label "' + l + '"'));
    ok(r.uniq === r.n, 'ids unique');
    // the tank canvas shows each piece: pixels in its bounds differ from the empty tank
    const px = await p.evaluate((IDS) => { const cv = document.getElementById('aquariumCanvas'); const B = __S._itemBounds || []; const ctx = cv.getContext('2d'); const k = cv.width / cv.getBoundingClientRect().width;
      return __S.hardscapeItems.map(it => { const q = B.find(x => x.uid === it.uid); if (!q) return -1; const d = ctx.getImageData(Math.round(q.x * 1), Math.round(q.y * 1), Math.max(1, Math.round(q.w)), Math.max(1, Math.round(q.h))).data; let warm = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > d[i + 2] + 25) warm++; return warm; }); }, IDS);
    px.forEach((n, i) => ok(n > 200, lang + ' piece ' + i + ' visible in the tank (' + n + ' warm px)'));
    const txt = await p.evaluate(() => document.body.innerText);
    const want = { ko: ['레드무어', '만자니타', '콜라 우드', '규화목'], en: ['Red Moor', 'Manzanita', 'Cholla', 'Petrified'], ja: ['レッドムーア', 'マンザニータ', 'チョーヤ', '珪化木'] }[lang];
    want.forEach(w => ok(txt.includes(w), lang + ' page shows ' + w));
    ok(errs.length === 0, lang + ' no page errors ' + errs.join(';'));
    await c.close();
  }
  console.log(`hstypetest: ${pass} passed, ${fail} failed`); await b.close(); })();
