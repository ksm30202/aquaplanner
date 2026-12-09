// r234: the selection card floats over the page — picking never moves the tank, and the card never hides the picked thing
const { chromium, devices } = require('playwright'); const path = require('path');
const S = process.argv[2]; let URL0, BUILD;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch();
  for (const [bn, rel] of [['shipped', 'sitec/site3'], ['test', 'site3']]) { BUILD = bn; URL0 = 'file://' + path.join(S, rel, 'index.html');
  const open = async (opt, lang = 'ko', theme) => { const c = await b.newContext({ ...opt, deviceScaleFactor: 1 });
    await c.addInitScript((t) => { sessionStorage.setItem('aq_intro_seen', '1'); if (t) localStorage.setItem('aq_theme', t); }, theme);
    const p = await c.newPage(); p._e = []; p.on('pageerror', e => p._e.push(e.message)); await p.goto(URL0 + '?lang=' + lang); await p.waitForTimeout(900);
    await p.evaluate(() => window.__apply(window.__PRE[0].id)); await p.waitForTimeout(500); return [c, p]; };
  const g = (p) => p.evaluate(() => {
    const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height }; };
    const dock = document.getElementById('selDock'), bar = document.getElementById('selBar');
    return { tank: R(document.getElementById('aquariumCanvas')), band: R(document.getElementById('pinnedTankBand')), dock: R(dock), bar: R(bar), docked: document.body.classList.contains('sel-docked'),
      top: dock.classList.contains('top'), shown: getComputedStyle(dock).display !== 'none' && !bar.hidden, inDock: bar.parentElement === dock, vw: document.documentElement.clientWidth, vh: innerHeight,
      sw: document.documentElement.scrollWidth, toast: R(document.getElementById('toast')) };
  });
  // the picked thing's place on screen (same sums as the drawing)
  const itemBox = (p) => p.evaluate(() => { const S = window.__S, cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect();
    const bb = (S._itemBounds || []).find(x => x.uid === S.selectedUid); if (!bb) return null;
    const W = cv.offsetWidth, H = cv.offsetHeight, z = S.zoom || 1, k = r.height / H; const pn = { x: 0, y: 0 };
    return { t: r.top + (H / 2 + (bb.y - H / 2) * z) * k, b: r.top + (H / 2 + (bb.y + bb.h - H / 2) * z) * k, z }; });
  const pick = (p, which) => p.evaluate((w) => { const S = window.__S; const its = S.hardscapeItems || [];
    const it = w === 'low' ? its.slice().sort((a, b) => (b.y || 0) - (a.y || 0))[0] : its[0]; S.selectedFishId = null; S.selectedUid = it && it.uid; window.__R(); return !!it; }, which);
  const pickFish = (p) => p.evaluate(() => { const S = window.__S; S.selectedUid = null; S.selectedFishId = Object.keys(S.stockCounts).find(k => S.stockCounts[k] > 0); window.__R(); });
  const unpick = (p) => p.evaluate(() => document.querySelector('#selBar [data-sel-act="close"]').click());

  for (const [name, opt] of [['pixel5', devices['Pixel 5']], ['iphoneSE', devices['iPhone SE']], ['tablet768', { viewport: { width: 768, height: 1024 } }], ['pc1280', { viewport: { width: 1280, height: 800 } }], ['pc1920', { viewport: { width: 1920, height: 1080 } }]]) {
    for (const lang of name === 'pixel5' ? ['ko', 'en', 'ja'] : ['ko']) {
      const T = `${BUILD} ${name} ${lang}:`; const [c, p] = await open(opt, lang);
      const a = await g(p); ok(!a.docked && !a.shown, `${T} no card before anything is picked`);
      await pick(p); await p.waitForTimeout(300); let s = await g(p);
      ok(Math.abs(s.tank.t - a.tank.t) < 1 && Math.abs(s.tank.h - a.tank.h) < 1, `${T} picking a stone does not move the tank (${a.tank.t} → ${s.tank.t})`);
      ok(s.docked && s.shown && s.inDock, `${T} the card shows`);
      ok(s.dock.l >= 7 && s.dock.r <= s.vw - 7 && s.sw <= s.vw, `${T} card inside the screen, no sideways scroll (${s.dock.l}-${s.dock.r}/${s.vw}, ${s.sw})`);
      ok(s.dock.b <= s.vh + 1 && s.dock.t >= 0, `${T} card fully on screen (${s.dock.t}-${s.dock.b}/${s.vh})`);
      ok(s.dock.l >= s.band.l - 1 && s.dock.r <= s.band.r + 1, `${T} card lines up with the tank column`);
      const ib = await itemBox(p); ok(ib && (ib.b <= s.dock.t || ib.t >= s.dock.b), `${T} card does not cover the picked stone (${ib && Math.round(ib.t)}-${ib && Math.round(ib.b)} vs ${s.dock.t}-${s.dock.b})`);
      ok(!(s.dock.t < s.tank.b && s.dock.b > s.tank.t) || s.top || s.vh < 700, `${T} on a tall screen the card sits below the tank`);
      // nothing in the bar is cut off
      ok(await p.evaluate(() => [...document.querySelectorAll('#selBar button')].every(x => { const r = x.getBoundingClientRect(); return r.width > 18 && x.scrollWidth <= x.clientWidth + 2; })), `${T} buttons in the card are not squeezed`);
      // a message appears above the card, not under it
      await p.evaluate(() => window.showToast ? window.showToast('test', 'ok') : document.getElementById('toast').classList.add('show')); await p.waitForTimeout(350);
      s = await g(p); if (s.toast && s.toast.h > 0 && !s.top) ok(s.toast.b <= s.dock.t + 1, `${T} a message shows above the card (${s.toast.b} ≤ ${s.dock.t})`);
      // the end of the page can still be reached
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250);
      const foot = await p.evaluate(() => { const f = document.querySelector('.app-footer'); const r = f.getBoundingClientRect(); const ls = [...f.querySelectorAll('a,button')].map(x => x.getBoundingClientRect().bottom); return Math.max(...ls); });
      s = await g(p); ok(s.top || foot <= s.dock.t + 1, `${T} footer links are not stuck under the card (${Math.round(foot)} ≤ ${s.dock.t})`);
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      // a fish
      await pickFish(p); await p.waitForTimeout(300); s = await g(p);
      ok(Math.abs(s.tank.t - a.tank.t) < 1 && s.shown, `${T} picking a fish does not move the tank`);
      // several at once (taller card)
      await pick(p); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('#selBar [data-sel-act="multi"]')?.click()); await p.waitForTimeout(300); s = await g(p);
      ok(Math.abs(s.tank.t - a.tank.t) < 1 && s.shown && s.dock.b <= s.vh + 1 && s.dock.t >= 0, `${T} several-at-once card: tank still, card on screen (${s.dock.t}-${s.dock.b})`);
      await p.evaluate(() => document.querySelector('#selBar [data-sel-act="mdone"]')?.click()); await p.waitForTimeout(200);
      // closing
      await pick(p); await p.waitForTimeout(200); await unpick(p); await p.waitForTimeout(250); s = await g(p);
      ok(!s.docked && !s.shown && Math.abs(s.tank.t - a.tank.t) < 1, `${T} × closes the card, tank where it was`);
      ok(await p.evaluate(() => getComputedStyle(document.body).paddingBottom === '0px' || !document.body.classList.contains('sel-docked')), `${T} the extra room at the page end goes away`);
      ok(p._e.length === 0, `${T} no errors ${p._e.join(';')}`);
      if (name === 'pixel5' && lang === 'ko') { await pick(p); await p.waitForTimeout(250); await p.screenshot({ path: S + `/seltest_${BUILD}_pixel5.png` }); }
      await c.close();
    }
  }
  // short screens: the tank reaches the bottom, so the card goes to the top when the picked thing is low
  for (const [name, opt] of [['phone-landscape', { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }], ['pc1280x600', { viewport: { width: 1280, height: 600 } }], ['pc1366x640', { viewport: { width: 1366, height: 640 } }]]) {
    const T = `${BUILD} ${name}:`; const [c, p] = await open(opt);
    const a = await g(p); await pick(p, 'low'); await p.waitForTimeout(300); const s = await g(p); const ib = await itemBox(p);
    ok(Math.abs(s.tank.t - a.tank.t) < 1, `${T} tank does not move`);
    ok(ib && (ib.b <= s.dock.t + 1 || ib.t >= s.dock.b - 1), `${T} card does not cover the picked stone (stone ${ib && Math.round(ib.t)}-${ib && Math.round(ib.b)}, card ${Math.round(s.dock.t)}-${Math.round(s.dock.b)}, top=${s.top})`);
    ok(s.dock.t >= 0 && s.dock.b <= s.vh + 1 && s.sw <= s.vw, `${T} card on screen, no sideways scroll`);
    await p.screenshot({ path: S + `/seltest_${BUILD}_${name}.png` });
    ok(p._e.length === 0, `${T} no errors ${p._e.join(';')}`); await c.close();
  }
  // full screen: the card goes into the full-screen view and comes back
  { const [c, p] = await open(devices['Pixel 5']); await pick(p); await p.waitForTimeout(250);
    await p.evaluate(() => document.getElementById('btnFullTank').click()); await p.waitForTimeout(900);
    let s = await g(p); ok(!s.inDock && !s.docked && BUILD && await p.evaluate(() => document.getElementById('fsHud').contains(document.getElementById('selBar'))), BUILD + ' full screen: the card moves into the full-screen view, no second card');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    if (await p.evaluate(() => document.body.classList.contains('tank-full'))) { await p.evaluate(() => document.querySelector('.full-exit, #btnFullExit')?.click()); await p.waitForTimeout(600); }
    s = await g(p); ok(s.inDock && (s.docked === s.shown), BUILD + ' full screen closed: the card is back in place ' + JSON.stringify([s.inDock, s.docked, s.shown]));
    ok(p._e.length === 0, 'full screen: no errors ' + p._e.join(';')); await c.close(); }
  // dark theme look
  { const [c, p] = await open(devices['Pixel 5'], 'ko', 'dark'); await pick(p); await p.waitForTimeout(300); await p.screenshot({ path: S + `/seltest_${BUILD}_dark.png` }); await c.close(); }
  }
  console.log(`seltest pass=${pass} fail=${fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
