// r241: visit statistics — the main actions send one named event (stubbed sjTrack), repeated actions are not counted twice, nothing typed is sent
const { chromium, devices } = require('playwright'); const path = require('path'); const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };
(async () => { const b = await chromium.launch();
  const ctx = async (init) => { const c = await b.newContext({ ...devices['iPhone 13'] }); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1');
      window.__ev = []; Object.defineProperty(window, 'sjTrack', { configurable: true, get() { return (n, p) => window.__ev.push([n, p || {}]); }, set() {} }); });
    if (init) await c.addInitScript(init);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=ko'); await p.waitForFunction(() => typeof __S === 'object' && !document.documentElement.classList.contains('sj-boot'), null, { timeout: 15000 }); await p.waitForTimeout(800);
    return { c, p, errs }; };
  const ev = (p) => p.evaluate(() => window.__ev);
  const names = async (p, n) => (await ev(p)).filter(e => e[0] === n);
  // example tank → presets, then a setup; layout & livestock lists; a species added twice; sim on twice
  let { c, p, errs } = await ctx();
  await p.click('#exampleBar [data-ex="presets"]'); await p.waitForTimeout(500);
  let e = await names(p, 'start_choice'); ok(e.length === 1 && e[0][1].how === 'presets' && e[0][1].from === 'example', 'example bar 🎯 → start_choice how=presets from=example ' + JSON.stringify(e));
  e = await names(p, 'preset_open'); ok(e.length === 1 && e[0][1].group === 'fish', 'preset list opened → preset_open ' + JSON.stringify(e));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open', 'on-top')); document.body.classList.remove('modal-open'); });
  await p.click('#exampleBar [data-ex="presets"]'); await p.waitForTimeout(400); ok((await names(p, 'preset_open')).length === 1, 'opening the setups again in the same visit is not counted twice');
  await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open', 'on-top')); document.body.classList.remove('modal-open'); });
  await p.click('#btnOpenLayoutShop'); await p.waitForTimeout(400); await p.click('#btnShopBack'); await p.waitForTimeout(300); await p.click('#btnOpenLayoutShop'); await p.waitForTimeout(400); await p.click('#btnShopBack'); await p.waitForTimeout(300);
  await p.click('#btnOpenFishShop'); await p.waitForTimeout(500);
  e = await names(p, 'shop_open'); ok(e.length === 2 && e.some(x => x[1].mode === 'layout') && e.some(x => x[1].mode === 'fish'), 'layout and livestock lists, each counted once ' + JSON.stringify(e));
  const plus = p.locator('#catalogList [data-fish-delta="1"]').nth(3); const sid = await plus.getAttribute('data-fish-id');
  await plus.click(); await p.waitForTimeout(250); await p.locator(`#catalogList [data-fish-delta="1"][data-fish-id="${sid}"]`).click(); await p.waitForTimeout(250);
  e = await names(p, 'stock_add'); ok(e.length === 1 && e[0][1].id === sid, 'a species added twice → one stock_add with its id ' + JSON.stringify(e));
  await p.locator(`#catalogList [data-fish-delta="-1"][data-fish-id="${sid}"]`).click(); await p.waitForTimeout(250);
  ok((await names(p, 'stock_add')).length === 1, 'taking one out sends nothing');
  await p.evaluate(() => { const b = document.getElementById('btnAutoSim'); b.click(); b.click(); b.click(); }); await p.waitForTimeout(200);
  ok((await names(p, 'sim_run')).length === 1, 'turning the simulation on (again) → one sim_run');
  const all = await ev(p); ok(all.every(([n, q]) => /^[a-z_]+$/.test(n) && Object.values(q).every(v => typeof v === 'string' || typeof v === 'number') && JSON.stringify(q).length < 80), 'every event is a plain name with short plain values ' + JSON.stringify(all.map(x => x[0])));
  ok(errs.length === 0, 'no page errors ' + errs.join('|')); await c.close();
  // empty tank: the start card's choices
  ({ c, p, errs } = await ctx(() => localStorage.setItem('aquarium_sim_save_v2', JSON.stringify({ v: 2, hardscapeItems: [], plantItems: [], stockCounts: {} }))));
  const card = await p.locator('[data-start="diy"]').count();
  if (card) { await p.click('[data-start="diy"]'); await p.waitForTimeout(400); e = await names(p, 'start_choice'); ok(e.length === 1 && e[0][1].how === 'diy' && e[0][1].from === 'card', 'empty tank card 🌿 → start_choice how=diy from=card ' + JSON.stringify(e)); }
  else ok(false, 'empty tank: start card shown');
  ok(errs.length === 0, 'empty tank: no page errors ' + errs.join('|')); await c.close();
  console.log(`tracktest pass=${pass} fail=${fail}`); await b.close(); })();
