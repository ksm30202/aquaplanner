// r235: "🧪 Simulate" shows the simulation tools on the layout / livestock screens too (they were hidden while setting up)
const { chromium, devices } = require('playwright'); const path = require('path');
const S = process.argv[2], ROOT = path.join(S, 'sitec', 'site3');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch();
  for (const [name, opt] of [['pixel5', devices['Pixel 5']], ['iphoneSE', devices['iPhone SE']], ['pc1280', { viewport: { width: 1280, height: 800 } }]]) {
    for (const lang of name === 'pixel5' ? ['ko', 'en', 'ja'] : ['ko']) {
      const T = `${name} ${lang}:`;
      const c = await b.newContext({ ...opt, deviceScaleFactor: 1 }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_tools_open', '0'); });
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto('file://' + path.join(ROOT, 'index.html') + '?lang=' + lang); await p.waitForTimeout(1300);
      await p.evaluate(() => window.__apply('beginner')); await p.waitForTimeout(400);
      const st = () => p.evaluate(() => { const v = s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.height > 0; };
        return { open: document.body.classList.contains('tools-open'), shop: document.body.classList.contains('in-shop'), actions: v('.tank-actions'), status: v('.tank-status'), feed: (() => { const f = [...document.querySelectorAll('.tank-actions button')].filter(x => x.getBoundingClientRect().height > 0); return f.length; })(), tankTop: Math.round(document.getElementById('aquariumCanvas').getBoundingClientRect().top), sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }; });
      for (const btn of ['#btnOpenLayoutShop', '#btnOpenFishShop']) {
        await p.click(btn); await p.waitForTimeout(600);
        let s = await st(); ok(s.shop && !s.open && !s.actions, `${T} ${btn}: tools folded on opening the screen`);
        const top0 = s.tankTop;
        await p.click('#btnMoreTools'); await p.waitForTimeout(400); s = await st();
        ok(s.open && s.actions && s.feed >= 4 && s.status, `${T} ${btn}: 🧪 shows the care buttons and status (${s.feed} buttons, status ${s.status})`);
        ok(s.tankTop === top0, `${T} ${btn}: the tank does not move (${top0} → ${s.tankTop})`);
        ok(s.sw <= s.vw, `${T} ${btn}: no sideways scroll`);
        // a care button works from here
        const before = await p.evaluate(() => (window.__S.pellets || []).length);
        const feed = await p.$('.tank-actions button[data-act="feed"], #btnFeed, .tank-actions button'); if (feed) { await feed.click(); await p.waitForTimeout(300); }
        ok(errs.length === 0, `${T} ${btn}: pressing a care button works without errors`);
        if (name === 'pixel5' && lang === 'ko') await p.screenshot({ path: `${S}/simtoggle_${btn.slice(4, 12)}.png` });
        await p.click('#btnMoreTools'); await p.waitForTimeout(300); s = await st();
        ok(!s.open && !s.actions && s.tankTop === top0, `${T} ${btn}: 🧪 again folds them away`);
        await p.evaluate(() => { const x = document.querySelector('#btnGoHome, [data-go-home], .shop-back, #btnShopDone, #btnBackHome'); if (x) x.click(); else if (window.__goHome) window.__goHome(); });
        await p.waitForTimeout(400);
        if ((await st()).shop) { await p.goto('file://' + path.join(ROOT, 'index.html') + '?lang=' + lang); await p.waitForTimeout(1200); await p.evaluate(() => window.__apply('beginner')); await p.waitForTimeout(300); }
      }
      // home screen still works as before
      let s = await st(); ok(!s.shop && !s.actions, `${T} home: folded`);
      await p.click('#btnMoreTools'); await p.waitForTimeout(300); s = await st(); ok(s.actions && s.status, `${T} home: 🧪 opens them`);
      ok(errs.length === 0, `${T} no page errors ` + errs.join(';'));
      await c.close();
    }
  }
  console.log(`simtoggletest pass=${pass} fail=${fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
