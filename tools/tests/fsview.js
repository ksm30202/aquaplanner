// full screen as shipped: opens for watching (filled, drifting, drag to look around, quiet HUD), ✏️ brings editing back
const { chromium } = require('playwright');
const root = process.argv[2];
const shots = process.argv[3] === 'shots';
let pass = 0, fail = 0;
const ok = (name, c, extra = '') => { console.log((c ? 'PASS ' : 'FAIL ') + name + ' ' + extra); c ? pass++ : fail++; };
(async () => {
  const b = await chromium.launch();
  for (const [vn, vp, mob] of [['pc', { width: 1600, height: 900 }, false], ['land', { width: 844, height: 390 }, true], ['port', { width: 390, height: 844 }, true]]) {
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); });
    const p = await c.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko');
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __S.lightForceOn = true; __R(); });
    await p.evaluate(() => document.getElementById('btnFullTank').click());
    await p.waitForTimeout(900);
    const st = () => p.evaluate(() => {
      const cv = document.getElementById('aquariumCanvas'), t = __tb();
      return { t, cw: cv.width, ch: cv.height, pad: __S._fsPad, tabs: [...document.querySelectorAll('#fsTabs button')].map(x => x.dataset.fsTab || x.dataset.fsAct), quiet: document.body.classList.contains('fs-quiet'), items: JSON.stringify(__S.plantItems.map(i => [i.nx, i.ny])) + JSON.stringify(__S.hardscapeItems.map(i => [i.nx, i.ny])), sel: __S.selectedUid };
    });
    let s = await st();
    ok(`${vn} opens for watching with the set-up tabs in the dock`, s.tabs.length === 6 && s.tabs[0] === 'fish', JSON.stringify(s.tabs));
    ok(`${vn} opens showing the whole tank, clear of the chips and the dock`, s.t.x >= 0 && s.t.y >= s.pad.top - 1 && s.t.x + s.t.w <= s.cw + 0.5 && s.t.y + s.t.h <= s.ch - s.pad.bot + 1 && s.pad.bot > 40, JSON.stringify({ t: s.t, pad: s.pad }));
    ok(`${vn} shown wide`, (vn === 'port') === /tank-rot( |$)/.test(await p.evaluate(() => document.body.className)) && !(await p.evaluate(() => document.body.classList.contains('tank-rot-ccw'))));
    {   // whole-tank view: a drag over a plant or stone moves and selects nothing
      const items0 = s.items, it = await p.evaluate(() => { const b = (__S._itemBounds || [])[0], cv = document.getElementById('aquariumCanvas').getBoundingClientRect(), rot = document.body.classList.contains('tank-rot'); const x = b.x + b.w / 2, y = b.y + b.h / 2; return rot ? { x: cv.right - y, y: cv.top + x } : { x: cv.left + x, y: cv.top + y }; });
      if (mob) { const cdp = await c.newCDPSession(p); const tp = (x, y) => [{ x, y, id: 1 }]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(it.x, it.y) }); for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(it.x + 8 * i, it.y + 8 * i) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await p.mouse.move(it.x, it.y); await p.mouse.down(); await p.mouse.move(it.x + 40, it.y + 40, { steps: 5 }); await p.mouse.up(); }
      await p.waitForTimeout(200);
      const s2 = await st();
      ok(`${vn} whole-tank view: nothing in the tank can be moved or selected`, s2.items === items0 && !s2.sel);
      const t0 = s2.t; await p.waitForTimeout(1200);
      ok(`${vn} whole-tank view stays still`, JSON.stringify((await st()).t) === JSON.stringify(t0));
    }
    if (shots) await p.screenshot({ path: `${root}/land/v_${vn}_whole.png` });
    await p.evaluate(() => document.getElementById('btnFsFill').click());
    await p.waitForTimeout(700);
    s = await st();
    ok(`${vn} 🖥️ on: tank covers the screen`, s.t.w >= s.cw - 1 && s.t.h >= s.ch - 1 && s.t.x <= 0.5 && s.t.y <= 0.5 && s.t.x + s.t.w >= s.cw - 0.5 && s.t.y + s.t.h >= s.ch - 0.5, JSON.stringify(s.t));
    if (shots) await p.screenshot({ path: `${root}/land/v_${vn}_watch.png` });
    // drifts by itself
    // (with no animals in the tank; with animals it follows them instead — see followtest.js)
    const kept = await p.evaluate(() => { const k = __S.stockCounts; __S.stockCounts = {}; __R(); return k; }); await p.waitForTimeout(400); s = await st();
    const y0 = s.t.y, x0 = s.t.x;
    await p.waitForTimeout(2500);
    s = await st();
    ok(`${vn} with no animals the view drifts slowly by itself`, Math.abs(s.t.y - y0) + Math.abs(s.t.x - x0) > 0.3 && Math.abs(s.t.y - y0) + Math.abs(s.t.x - x0) < 80, JSON.stringify({ dy: s.t.y - y0, dx: s.t.x - x0 }));
    await p.evaluate((k) => { __S.stockCounts = k; __R(); }, kept); await p.waitForTimeout(300);
    // drag looks around and moves nothing
    const items0 = s.items;
    const rot = vn === 'port';
    const cx = vp.width / 2, cy = vp.height / 2;
    const before = (await st()).t;
    if (mob) {
      const cdp = await c.newCDPSession(p);
      const tp = (x, y) => [{ x, y, id: 1 }];
      const [dx, dy] = rot ? [60, 0] : [0, 60];   // on the turned screen "down the tank" is across the phone
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(cx, cy) });
      for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(cx + dx * i / 6, cy + dy * i / 6) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx, cy + 30, { steps: 3 }); await p.mouse.move(cx, cy + 60, { steps: 3 }); await p.mouse.up();
    }
    await p.waitForTimeout(200);
    s = await st();
    ok(`${vn} dragging moves the view`, Math.abs(s.t.y - before.y) > 20 || Math.abs(s.t.x - before.x) > 20, JSON.stringify({ dy: s.t.y - before.y, dx: s.t.x - before.x }));
    ok(`${vn} dragging moves nothing in the tank and selects nothing`, s.items === items0 && !s.sel);
    const held = s.t;
    await p.waitForTimeout(1500);
    s = await st();
    ok(`${vn} the view rests after a drag`, Math.abs(s.t.y - held.y) < 0.01 && Math.abs(s.t.x - held.x) < 0.01);
    // quiet HUD
    await p.waitForTimeout(5200);
    s = await st();
    ok(`${vn} chips and buttons fade away when left alone`, s.quiet === true);
    if (shots) await p.screenshot({ path: `${root}/land/v_${vn}_quiet.png` });
    if (mob) await p.touchscreen.tap(cx, cy); else await p.mouse.move(cx + 5, cy + 5);
    await p.waitForTimeout(900);
    s = await st();
    ok(`${vn} a touch brings them back`, s.quiet === false);
    // a tab's sheet: the whole tank shows for setting up, nothing fades; closing it goes back to watching
    await p.evaluate(() => document.querySelector('[data-fs-tab="plants"]').click());
    await p.waitForTimeout(800);
    s = await st();
    ok(`${vn} a sheet opens from the tabs and the whole tank shows`, await p.evaluate(() => !document.getElementById('fsSheet').hidden) && s.t.x >= 0 && s.t.y >= 0 && s.t.x + s.t.w <= s.cw + 0.5 && s.t.y + s.t.h <= s.ch + 0.5, JSON.stringify(s.t));
    if (shots) await p.screenshot({ path: `${root}/land/v_${vn}_edit.png` });
    await p.waitForTimeout(5600);
    ok(`${vn} nothing fades while a sheet is open`, (await st()).quiet === false);
    await p.evaluate(() => document.querySelector('[data-fs-act="close"]').click());
    await p.waitForTimeout(700);
    s = await st();
    ok(`${vn} back to watching`, s.tabs.length === 6 && await p.evaluate(() => document.getElementById('fsSheet').hidden) && s.t.w >= s.cw - 1);
    // whole-tank view while watching
    await p.evaluate(() => document.getElementById('btnFsFill').click());
    await p.waitForTimeout(700);
    s = await st();
    ok(`${vn} 🖥️ off: the whole tank shows`, s.t.x >= 0 && s.t.y >= 0 && s.t.x + s.t.w <= s.cw + 0.5 && s.t.y + s.t.h <= s.ch + 0.5, JSON.stringify(s.t));
    // a cube tank: filled = always wide (a phone held upright shows it turned); whole-tank view = whichever way shows it biggest
    await p.evaluate(() => { document.getElementById('btnFsFill').click(); __S.tankPresetId = 'cube30h'; __R(); document.getElementById('btnFullExit').click(); });
    await p.waitForTimeout(150);   // straight back in
    await p.evaluate(() => document.getElementById('btnFullTank').click());
    await p.waitForTimeout(1200);
    let cls = await p.evaluate(() => document.body.className);
    ok(`${vn} cube tank, filled: shown wide`, !cls.includes('tank-rot-ccw') && (vn === 'port') === /tank-rot( |$)/.test(cls), cls);
    s = await st();
    ok(`${vn} cube tank, filled: covers the screen`, s.t.w >= s.cw - 1 && s.t.h >= s.ch - 1, JSON.stringify(s.t));
    if (shots) await p.screenshot({ path: `${root}/land/v_${vn}_cube.png` });
    await p.evaluate(() => document.getElementById('btnFsFill').click());
    await p.waitForTimeout(700);
    cls = await p.evaluate(() => document.body.className);
    ok(`${vn} cube tank, whole-tank view: still shown wide`, !cls.includes('tank-rot-ccw') && (vn === 'port') === /tank-rot( |$)/.test(cls), cls);
    await p.evaluate(() => document.getElementById('btnFsFill').click());
    await p.waitForTimeout(500);
    await p.evaluate(() => document.getElementById('btnFullExit').click());
    await p.waitForTimeout(500);
    ok(`${vn} leaving full screen clears everything`, await p.evaluate(() => !document.body.classList.contains('tank-full') && !document.body.classList.contains('fs-quiet') && !__S._fsPad));
    ok(`${vn} no script errors`, errs.length === 0, errs.join('|').slice(0, 200));
    await c.close();
  }
  await b.close();
  console.log(`pass=${pass} fail=${fail}`);
})();
