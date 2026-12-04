// front/back order by hand, nothing ties itself onto a marimo, marimo S is about a guppy long
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __S.stockCounts = {}; __R(); }); await p.waitForTimeout(900);
  // ---- marimo size
  const cm = await p.evaluate(() => ({ s: __icm('dc_moss_ball', 'S'), m: __icm('dc_moss_ball', 'M'), guppy: 4.5 }));
  ok('marimo S is about a guppy long (4–5.5cm)', cm.s.w >= 4 && cm.s.w <= 5.5 && cm.m.w > cm.s.w, JSON.stringify(cm));
  // ---- a rhizome plant dropped over a marimo stays on the floor; over a stone it ties on
  const tie = await p.evaluate(() => {
    const set = (hid) => { __S.hardscapeItems = [{ uid: 'h1', id: hid, size: 'L', nx: 0.5, ny: 0.9 }]; __S.plantItems = [{ uid: 'p1', id: 'pl_anubias', size: 'M', nx: 0.5, ny: 0.5 }, { uid: 'p2', id: 'pl_javafern', size: 'M', nx: 0.51, ny: 0.5 }]; __R(); window.__dbgAttach = []; __scene(); const n = window.__dbgAttach.length; window.__dbgAttach = null; return n; };
    return { ball: set('dc_moss_ball'), stone: set('st_river') };
  });
  ok('nothing ties itself onto a marimo', tie.ball === 0, JSON.stringify(tie));
  ok('the same plants still tie onto a stone', tie.stone === 2, JSON.stringify(tie));
  await p.screenshot({ path: root + '/art3/z_tied.png', clip: { x: 0, y: 0, width: 1000, height: 520 } });
  // ---- order: wood, stone in front of it, a plant in front of both
  const order = () => p.evaluate(() => { __scene(); return __S._drawSeq.map(e => e.uid).join('>'); });
  await p.evaluate(() => { __S.hardscapeItems = [{ uid: 'wood', id: 'dw_root', size: 'M', nx: 0.5, ny: 0.9 }, { uid: 'stone', id: 'st_seiryu', size: 'M', nx: 0.52, ny: 0.9 }, { uid: 'far', id: 'st_river', size: 'S', nx: 0.9, ny: 0.9 }]; __S.plantItems = [{ uid: 'bgp', id: 'pl_vallisneria', size: 'M', nx: 0.5, ny: 0.9 }, { uid: 'fgp', id: 'pl_crypto', size: 'M', nx: 0.5, ny: 0.9 }]; __R(); });
  const o0 = await order(); ok('usual order: background plant, wood, stone, other plants', o0 === 'bgp>wood>stone>far>fgp', o0);
  await p.screenshot({ path: root + '/art3/z_before.png', clip: { x: 0, y: 0, width: 1000, height: 520 } });
  const act = (uid, how) => p.evaluate(([uid, how]) => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(x => x.uid === uid); const r = __reo(it, how); __scene(); return r; }, [uid, how]);
  ok('wood one step forward passes the stone it overlaps, not the plants', await act('wood', 'fwd') && (await order()) === 'bgp>stone>wood>far>fgp', await order());
  ok('one more step passes the plant in front', await act('wood', 'fwd') && (await order()) === 'bgp>stone>far>fgp>wood', await order());
  ok('nothing left to pass: stays put', !(await act('wood', 'fwd')) && (await order()) === 'bgp>stone>far>fgp>wood');
  await p.screenshot({ path: root + '/art3/z_after.png', clip: { x: 0, y: 0, width: 1000, height: 520 } });
  ok('to back: behind the background plant too', await act('wood', 'back') && (await order()).startsWith('wood>'), await order());
  ok('already at the back: no change', !(await act('wood', 'back')));
  ok('a plant can go behind the hardscape', await act('fgp', 'back') && (await order()).startsWith('fgp>wood>'), await order());
  ok('to front', await act('fgp', 'front') && (await order()).endsWith('>fgp'), await order());
  ok('one step back passes the nearest overlapping thing only', await act('fgp', 'bwd') && (await order()) === 'wood>bgp>fgp>stone>far', await order());
  ok('an item that overlaps nothing does not move', !(await act('far', 'fwd')) && !(await act('far', 'bwd')));
  // ---- survives save and reload, and undo
  const saved = await p.evaluate(() => { __save(); const d = JSON.parse(localStorage.getItem('aquarium_sim_save_v2')); return d.hardscapeItems.find(x => x.uid === 'wood').z; });
  ok('the order is saved with the tank', typeof saved === 'number', saved);
  // ---- buttons
  await p.evaluate(() => { __S.selectedUid = 'stone'; __rsb(); }); await p.waitForTimeout(200);
  await p.locator('#selBar [data-sel-act="layer"]').click(); await p.waitForTimeout(150);
  const btns = await p.evaluate(() => [...document.querySelectorAll('#selBar .sel-layer .sel-btn')].map(x => x.textContent.trim()));
  ok('the order button opens four choices', btns.length === 4 && /맨 앞/.test(btns[0]) && /맨 뒤/.test(btns[3]), JSON.stringify(btns));
  await p.locator('#selBar').screenshot({ path: root + '/art3/z_bar.png' });
  const before = await order(); await p.locator('#selBar [data-sel-act="zfront"]').click(); await p.waitForTimeout(250);
  const after = await order(); ok('"맨 앞" on the selected stone brings it to the front', before !== after && after.endsWith('>stone'), after);
  const toast = await p.evaluate(() => document.body.innerText.includes('맨 앞으로 보냈어요')); ok('a short message confirms it', toast);
  await p.locator('#btnUndo').click(); await p.waitForTimeout(300);
  ok('undo puts the order back', (await order()) === before, await order());
  const sh = await p.evaluate(() => { const o = __bsp(); const st = o.h.find(a => a[0] === 'dw_root'); return st; });
  ok('the share link carries the order', typeof sh[7] === 'number', JSON.stringify(sh));
  // phone width: the bar still fits
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await p.evaluate(() => { __S.selectedUid = 'stone'; __rsb(); }); await p.waitForTimeout(200);
  const fit = await p.evaluate(() => { const bar = document.getElementById('selBar'), r = bar.getBoundingClientRect(); return { wide: document.documentElement.scrollWidth > innerWidth + 1, l: r.left, rr: r.right, clipped: [...bar.querySelectorAll('.sel-layer .sel-btn')].filter(x => x.scrollWidth > x.clientWidth + 1).length }; });
  ok('phone: the bar and its four choices fit', !fit.wide && fit.l >= 0 && fit.rr <= 391 && fit.clipped === 0, JSON.stringify(fit));
  await p.locator('#selBar').screenshot({ path: root + '/art3/z_bar_phone.png' });
  ok('no page errors', !errs.length, errs.join('|'));
  console.log(R.join('\n')); await b.close(); })();
