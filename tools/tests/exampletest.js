// first visit: a finished example tank instead of an empty tank with a card to choose from
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const st = (p) => p.evaluate(() => ({ stock: Object.values(__S.stockCounts || {}).reduce((a, n) => a + n, 0), plants: __S.plantItems.length, hard: __S.hardscapeItems.length, bar: !document.getElementById('exampleBar').hidden, card: !document.getElementById('startOverlay').hidden,
    saved: localStorage.getItem('aquarium_sim_save_v2'), lit: !!__S.computed.isLightActuallyOn, force: !!__S.lightForceOn, text: document.getElementById('exampleBar').innerText, toast: document.querySelector('.toast.show, .toast.open, #toast.show')?.textContent || '',
    clip: [...document.querySelectorAll('#exampleBar button')].filter(x => x.scrollWidth > x.clientWidth + 1).length, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
  const booted = async (p) => { for (let i = 0; i < 16; i++) { if (await p.evaluate(() => !document.documentElement.classList.contains('sj-boot') && !!window.__S)) return; await p.clock.runFor(500); } };
  const open = async (lang, w, h, hour, init) => { const c = await b.newContext({ viewport: { width: w, height: h } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); if (init) await c.addInitScript(init);
    const p = await c.newPage(); p._errs = []; p.on('pageerror', e => p._errs.push(e.message)); if (hour != null) await p.clock.install({ time: new Date(2026, 11, 6, hour, 0, 0) });
    await p.goto('file://' + root + '/site3/index.html?lang=' + lang); if (hour != null) await p.clock.runFor(1500); else await p.waitForTimeout(900); return [c, p]; };
  for (const [lang, w, h] of [['ko', 390, 844], ['en', 360, 740], ['ja', 320, 640], ['ko', 1280, 800]]) { const T = `${lang} ${w}:`;
    let [c, p] = await open(lang, w, h, 14); let s = await st(p);
    ok(`${T} a first visit opens on a finished tank (animals, plants, stones) with no card over it`, s.stock > 5 && s.plants > 2 && s.hard > 0 && !s.card, JSON.stringify([s.stock, s.plants, s.hard, s.card]));
    ok(`${T} a line under the tank says it is an example and offers three ways on, none cut off, no sideways scroll`, s.bar && /예시|example|見本/.test(s.text) && (await p.locator('#exampleBar button').count()) === 3 && !s.clip && !s.wide, JSON.stringify([s.text.slice(0, 40), s.clip, s.wide]));
    ok(`${T} it appears without a message or a log entry`, !s.toast, s.toast);
    ok(`${T} by day the light is on by its timer`, s.lit && !s.force, JSON.stringify([s.lit, s.force]));
    await p.clock.runFor(9000); s = await st(p);
    ok(`${T} left alone, the example is not auto-saved`, !s.saved && s.bar);
    // changing something makes it the visitor's own
    await p.evaluate(() => { const id = Object.keys(__S.stockCounts)[0]; __S.stockCounts[id] += 1; __R(); }); await p.clock.runFor(9000); s = await st(p);
    ok(`${T} after a change the line goes away and auto-save keeps the tank`, !s.bar && !!s.saved && JSON.parse(s.saved).plantItems.length > 2);
    ok(`${T} no page errors`, !p._errs.length, p._errs.join('|')); await c.close();
    // at night the light is switched on by hand so the first look is not dark
    [c, p] = await open(lang, w, h, 23); s = await st(p);
    ok(`${T} at night the example is still shown lit, without the light being forced on`, s.lit && !s.force && s.bar, JSON.stringify([s.lit, s.force]));
    // build my own: empties the tank and opens the tank picker, with no card in the way; undo brings the example back
    await p.locator('[data-ex="diy"]').click(); await p.clock.runFor(800); s = await st(p);
    const shop = await p.evaluate(() => { const v = document.getElementById('shopView'); return !!v && !v.hidden && getComputedStyle(v).display !== 'none'; });
    ok(`${T} "build my own" empties the tank and opens the tank picker (no card, no example line)`, s.stock === 0 && !s.plants && !s.hard && !s.bar && !s.card && shop, JSON.stringify([s.stock, s.plants, s.card, shop]));
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.clock.runFor(600); s = await st(p);
    ok(`${T} ↶ brings the example tank back`, s.stock > 5 && s.plants > 2, JSON.stringify([s.stock, s.plants]));
    await c.close();
    // other setups: the list opens; applying one replaces the example
    [c, p] = await open(lang, w, h, 14); await p.locator('[data-ex="presets"]').click(); await p.clock.runFor(600);
    ok(`${T} "other setups" opens the list of recommended setups`, await p.evaluate(() => document.getElementById('presetModal').classList.contains('open')));
    const before = await p.evaluate(() => JSON.stringify(__S.stockCounts)); await p.evaluate(() => { const bs = [...document.querySelectorAll('[data-preset-apply]')]; (bs.find(x => x.dataset.presetApply !== 'starter') || bs[0]).click(); }); await p.clock.runFor(800); s = await st(p);
    ok(`${T} applying another setup replaces the example and the line goes away`, !s.bar && s.stock > 0 && (await p.evaluate(() => JSON.stringify(__S.stockCounts))) !== before);
    await c.close();
    // from a photo: tank emptied, the file picker opens
    [c, p] = await open(lang, w, h, 14); const fc = p.waitForEvent('filechooser', { timeout: 4000 }).then(() => true, () => false);
    await p.locator('[data-ex="photo"]').click(); await p.clock.runFor(800); const picked = await fc; s = await st(p);
    ok(`${T} "from a photo" empties the tank and opens the photo guide (or the file picker)`, s.stock === 0 && !s.bar && !s.card && (picked || await p.evaluate(() => document.getElementById('photoGuideModal').classList.contains('open'))), JSON.stringify([s.stock, s.card, picked]));
    // reset: the empty tank and the start card, as before
    await p.evaluate(() => { __S.stockCounts = { tr_neon: 3 }; __R(); document.getElementById('btnResetTank').click(); }); await p.clock.runFor(600);
    await p.evaluate(() => { const y = document.querySelector('.confirm-yes, [data-confirm="yes"], #btnConfirmYes'); if (y) y.click(); }); await p.clock.runFor(600); s = await st(p);
    ok(`${T} after 🔄 reset the tank is empty with the start card, not the example again`, s.stock === 0 && s.card && !s.bar, JSON.stringify([s.stock, s.card, s.bar]));
    await c.close();
    // full screen hides the line
    [c, p] = await open(lang, w, h, 14); await p.evaluate(() => document.getElementById('btnFullTank').click()); await p.clock.runFor(900);
    ok(`${T} the line is hidden in full screen`, await p.evaluate(() => getComputedStyle(document.getElementById('exampleBar')).display === 'none')); await c.close();
  }
  // a returning visitor with a saved tank gets that tank
  { let [c, p] = await open('ko', 390, 844, 14); await p.evaluate(() => { __S.stockCounts = { tr_guppy: 4 }; __R(); document.getElementById('btnSaveLocal').click(); }); await p.clock.runFor(500);
    for (let i = 0; i < 16 && !(await p.evaluate(() => (localStorage.getItem('aquarium_sim_save_v2') || '').includes('tr_guppy'))); i++) await p.clock.runFor(500);
    const saved = await p.evaluate(() => (localStorage.getItem('aquarium_sim_save_v2') || '').includes('tr_guppy')); await p.reload(); await p.clock.runFor(1500); await booted(p); const s = await st(p);
    ok('a visitor with a saved tank gets their own tank back, with no example line', !!saved && !s.bar && (await p.evaluate(() => __S.stockCounts.tr_guppy)) === 4, JSON.stringify([!!saved, s.bar])); await c.close();
    // a saved EMPTY tank (reset with auto-save on) stays empty with the start card
    [c, p] = await open('ko', 390, 844, 14, () => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); } });
    await p.evaluate(() => { __S.stockCounts = { tr_guppy: 4 }; __R(); document.getElementById('btnSaveLocal').click(); document.getElementById('btnResetTank').click(); }); await p.clock.runFor(9000);
    await p.reload(); await p.clock.runFor(1500); const s2 = await st(p);
    ok('a visitor who emptied their tank on purpose (saved empty) is not given the example', s2.stock === 0 && !s2.bar, JSON.stringify([s2.stock, s2.bar, s2.card])); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
