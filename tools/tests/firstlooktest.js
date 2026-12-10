// the first look as shipped: natural view, light shown on at any hour (worked out on the timer), simulation tools folded on every screen, auto-save only
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (lang, w, h, hour, init) => { const c = await b.newContext({ viewport: { width: w, height: h } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); if (init) await c.addInitScript(init);
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message)); await p.clock.install({ time: new Date(2026, 11, 6, hour, 0, 0) });
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.clock.runFor(1500); return [c, p]; };
  const booted = async (p) => { for (let i = 0; i < 16; i++) { if (await p.evaluate(() => !document.documentElement.classList.contains('sj-boot') && !!window.__S)) return; await p.clock.runFor(500); } };
  const vis = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
  for (const [lang, w, h] of [['ko', 390, 844], ['en', 360, 740], ['ja', 320, 640], ['ko', 1280, 800], ['en', 820, 1180]]) { const T = `${lang} ${w}:`;
    let [c, p] = await open(lang, w, h, 23);
    let s = await p.evaluate(() => ({ nat: document.getElementById('btnNatural').classList.contains('on') || document.getElementById('btnNatural').getAttribute('aria-pressed') === 'true', lit: __S.computed.isLightActuallyOn, force: __S.lightForceOn, chosen: __S.lightChosen, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok(`${T} at 23:00 the tank is shown lit, with the light neither forced on nor chosen yet`, s.lit && !s.force && s.chosen === false, JSON.stringify(s));
    ok(`${T} the natural view is on from the start`, s.nat, JSON.stringify(s));
    ok(`${T} no sideways scroll`, !s.wide);
    // simulation tools folded, the health badge and the button to open them in sight
    ok(`${T} the care buttons, clock, water values and health badge are folded away; the "simulation" button is in sight`, !(await vis(p, '#btnFeed')) && !(await vis(p, '#simClock')) && !(await vis(p, '#chemSummary')) && !(await vis(p, '#btnReport')) && await vis(p, '#btnMoreTools'));
    await p.locator('#btnMoreTools').click(); await p.clock.runFor(400);
    ok(`${T} "simulation" opens them`, await vis(p, '#btnFeed') && await vis(p, '#simClock') && await vis(p, '#btnReport') && await vis(p, '#btnWaterChange'));
    ok(`${T} opened, nothing runs off the side`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.tank-actions .ta-btn, .view-tools > *')].every(e => { const r = e.getBoundingClientRect(); return r.width === 0 || (r.left >= -1 && r.right <= innerWidth + 1); })));
    await p.reload(); await p.clock.runFor(1500); await booted(p);
    for (let i = 0; i < 6 && !(await vis(p, '#btnFeed')); i++) { await p.clock.runFor(300); await p.waitForTimeout(150); }   // a slow reload under load: give the restored panel a moment
    ok(`${T} the opened state is remembered on the next visit`, await vis(p, '#btnFeed'));
    await p.locator('#btnMoreTools').click(); await p.clock.runFor(300);
    // auto-save only
    if (w <= 640) { await p.locator('#btnHdrMenu').click(); await p.clock.runFor(300); }
    ok(`${T} there are no save, load or auto-save buttons; reset is there`, !(await vis(p, '#btnSaveLocal')) && !(await vis(p, '#btnLoadLocal')) && !(await vis(p, '#btnAutoSave')) && await vis(p, '#btnResetTank'));
    // the light: plants are worked out on the timer while unchosen; choosing the timer at night darkens the tank; choosing "on" keeps it lit
    const growth = () => p.evaluate(() => { const a0 = __S.algaeLevel; __run(24); return __S.algaeLevel - a0; });
    const gDefault = await growth();
    await p.evaluate(() => { __S.lightChosen = true; __S.lightForceOn = true; __R(); }); const gForced = await growth();
    await p.evaluate(() => { __S.lightChosen = true; __S.lightForceOn = false; __R(); }); const gTimer = await growth(); const darkOnTimer = await p.evaluate(() => !__S.computed.isLightActuallyOn);
    ok(`${T} unchosen, a day adds algae like the timer does, less than a light left on all day`, Math.abs(gDefault - gTimer) < Math.abs(gForced - gTimer) * 0.5 + 0.2 && gForced > gDefault, JSON.stringify([gDefault, gTimer, gForced].map(x => +x.toFixed(2))));
    ok(`${T} once the timer is chosen, the tank is dark at night`, darkOnTimer);
    ok(`${T} no page errors`, !p._errs.length, p._errs.join('|')); await c.close();
    // the light panel says what the default does, and picking a mode there counts as chosen
    [c, p] = await open(lang, w, h, 23); await p.evaluate(() => document.getElementById('lightStatusBadge').click()); await p.clock.runFor(400);
    const lp = await p.evaluate(() => ({ on: document.querySelector('#lightModeSeg [data-light-mode="on"]').classList.contains('on'), txt: document.getElementById('txtLightMode').textContent }));
    ok(`${T} the light panel shows "on" and says plants and algae are worked out for 8 hours a day`, lp.on && /8/.test(lp.txt), JSON.stringify(lp));
    await p.evaluate(() => document.querySelector('#lightModeSeg [data-light-mode="auto"]').click()); await p.clock.runFor(400);
    ok(`${T} picking the timer there darkens the tank at night and is kept as the choice`, await p.evaluate(() => __S.lightChosen === true && !__S.computed.isLightActuallyOn));
    await p.clock.runFor(9000); await p.reload(); await p.clock.runFor(1500);
    ok(`${T} the choice survives a reload (auto-saved)`, await p.evaluate(() => __S.lightChosen === true && !__S.computed.isLightActuallyOn && !!localStorage.getItem('aquarium_sim_save_v2')));
    await c.close();
  }
  // earlier visitors
  { let [c, p] = await open('ko', 390, 844, 23, () => { if (!localStorage.getItem('seed')) { localStorage.setItem('seed', '1'); localStorage.setItem('aq_view', 'classic'); localStorage.setItem('aq_autosave', '0'); } });
    ok('a visitor who had switched the natural view off keeps the classic view', await p.evaluate(() => !(document.getElementById('btnNatural').classList.contains('on') || document.getElementById('btnNatural').getAttribute('aria-pressed') === 'true')));
    await p.evaluate(() => { const id = Object.keys(__S.stockCounts)[0]; __S.stockCounts[id] += 2; __R(); }); await p.clock.runFor(9000);
    ok('a visitor who had auto-save switched off is auto-saved now (there is no other way to keep the tank)', await p.evaluate(() => !!localStorage.getItem('aquarium_sim_save_v2'))); await c.close();
    // an older saved tank on the timer (no lightChosen in it) opens lit; one with the light switched off by hand stays off
    const mk = (extra) => `(() => { if (localStorage.getItem('seed')) return; localStorage.setItem('seed', '1'); localStorage.setItem('aquarium_sim_save_v2', JSON.stringify(Object.assign({ tankPresetId: 'tank60', lightId: 'led_basic', stockCounts: { tr_neon: 6 }, plantItems: [], hardscapeItems: [], plantCounts: {}, realTime: true }, ${extra}))); })()`;
    [c, p] = await open('ko', 390, 844, 23, mk('{}'));
    const o1 = await p.evaluate(() => ({ lit: __S.computed.isLightActuallyOn, neon: __S.stockCounts.tr_neon, light: __S.lightId, bar: !document.getElementById('exampleBar').hidden }));
    ok('an older saved tank that was on the timer opens lit at night, and is the visitor\'s own tank (no example)', o1.neon === 6 && !o1.bar && (o1.lit || o1.light === 'off'), JSON.stringify(o1)); await c.close();
    [c, p] = await open('ko', 390, 844, 14, mk('{ nightMode: true }'));
    ok('an older saved tank with the light switched off by hand stays off', await p.evaluate(() => !__S.computed.isLightActuallyOn && __S.lightChosen === true)); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
