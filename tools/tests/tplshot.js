const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const w of [1100, 360]) { const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); p.on('console', m => console.log(m.text().slice(0,300))); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
    await p.evaluate(() => { __apply('beginner', true); __R(); document.getElementById('btnOpenLayoutShop').click(); __S.mainTab = 'layout'; __rct(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const f = document.querySelector('.comp-fold'); if (f && !f.open) f.querySelector('summary').click(); }); await p.waitForTimeout(600);
    const info = await p.evaluate(() => [...document.querySelectorAll('.tpl-thumb')].map(cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 400) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return [cv.dataset.thumbId, s.size, Math.round(cv.getBoundingClientRect().width)]; }));
    console.log(w, JSON.stringify(info));
    const el = await p.$('.comp-fold'); await p.evaluate(() => { const f = document.querySelector(".comp-fold"); let n = f, o = []; while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.display === "none" || cs.visibility === "hidden") o.push(n.tagName + "." + n.className + "#" + n.id); n = n.parentElement; } console.log("hidden:" + o.join(" > ")); }); await el.scrollIntoViewIfNeeded(); await el.screenshot({ path: `${S}/art3/tplthumb_${w}.png` }); await c.close(); }
  await b.close(); })();
