// tapping again where things overlap steps to the next one; dragging there still moves the selected one; order can be reset
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __S.stockCounts = {};
    __S.hardscapeItems = [{ uid: 'wood', id: 'dw_root', size: 'M', nx: 0.5, ny: 0.9 }, { uid: 'stone', id: 'st_seiryu', size: 'M', nx: 0.52, ny: 0.9 }, { uid: 'far', id: 'st_river', size: 'S', nx: 0.9, ny: 0.9 }]; __S.plantItems = []; __S.selectedUid = null; __R(); __rsb(); });
  await p.waitForTimeout(900);
  const pt = (uid) => p.evaluate((uid) => { __scene(); const cv = document.getElementById('aquariumCanvas').getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === uid); return { x: cv.left + bd.x + bd.w / 2, y: cv.top + bd.y + bd.h / 2 }; }, uid);
  const sel = () => p.evaluate(() => __S.selectedUid);
  let s = await pt('stone');
  await p.mouse.click(s.x, s.y); await p.waitForTimeout(150); ok('first tap picks the smaller thing on top', (await sel()) === 'stone', await sel());
  ok('first time: a hint says how to reach what is underneath', await p.evaluate(() => document.getElementById('toast').textContent.includes('한 번 더 탭')));
  await p.screenshot({ path: root + '/art3/hint.png', clip: { x: 0, y: 150, width: 1000, height: 550 } });
  s = await pt('stone'); await p.mouse.click(s.x, s.y); await p.waitForTimeout(150); ok('tapping the same spot again picks the wood under it', (await sel()) === 'wood', await sel());
  await p.screenshot({ path: root + '/art3/cycle_wood.png', clip: { x: 0, y: 150, width: 1000, height: 520 } });
  s = await pt('stone'); await p.mouse.click(s.x, s.y); await p.waitForTimeout(150); ok('and once more comes back round to the stone', (await sel()) === 'stone', await sel());
  await p.evaluate(() => { document.getElementById('toast').textContent = ''; __S.selectedUid = null; __rsb(); }); s = await pt('stone'); await p.mouse.click(s.x, s.y); await p.waitForTimeout(150);
  ok('the hint shows only once', await p.evaluate(() => document.getElementById('toast').textContent === ''));
  // drag while the wood is selected: the wood moves, not the stone on top
  s = await pt('stone'); await p.mouse.click(s.x, s.y); await p.waitForTimeout(150); s = await pt('stone');
  const before = await p.evaluate(() => ({ w: __S.hardscapeItems[0].nx, s: __S.hardscapeItems[1].nx }));
  await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.move(s.x - 40, s.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
  const after = await p.evaluate(() => ({ w: __S.hardscapeItems[0].nx, s: __S.hardscapeItems[1].nx, sel: __S.selectedUid }));
  ok('dragging there moves the selected wood and leaves the stone', after.w < before.w - 0.02 && after.s === before.s && after.sel === 'wood', JSON.stringify({ before, after }));
  // a spot with a single item: tapping twice keeps it
  let f = await pt('far'); await p.mouse.click(f.x, f.y); await p.waitForTimeout(120); f = await pt('far'); await p.mouse.click(f.x, f.y); await p.waitForTimeout(120);
  ok('a thing on its own stays selected on a second tap', (await sel()) === 'far', await sel());
  // reset button
  await p.evaluate(() => { __S.selectedUid = 'wood'; __S._selLayer = true; __rsb(); }); await p.waitForTimeout(150);
  ok('no reset button while the order is the usual one', (await p.locator('#selBar [data-sel-act="zreset"]').count()) === 0);
  await p.locator('#selBar [data-sel-act="zfront"]').click(); await p.waitForTimeout(250);
  ok('reset button appears once it was moved', (await p.locator('#selBar [data-sel-act="zreset"]').count()) === 1);
  await p.locator('#selBar').screenshot({ path: root + '/art3/cycle_bar.png' });
  await p.locator('#selBar [data-sel-act="zreset"]').click(); await p.waitForTimeout(250);
  const o = await p.evaluate(() => { __scene(); return { seq: __S._drawSeq.map(e => e.uid).join('>'), z: __S.hardscapeItems[0].z }; });
  ok('reset puts it back in the usual order', o.seq === 'wood>stone>far' && o.z === undefined, JSON.stringify(o));
  // phone
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  await p.evaluate(() => { __S.selectedUid = 'wood'; __S._selLayer = true; __reo(__S.hardscapeItems[0], 'front'); __rsb(); }); await p.waitForTimeout(200);
  const fit = await p.evaluate(() => { const bar = document.getElementById('selBar'), r = bar.getBoundingClientRect(); return { wide: document.documentElement.scrollWidth > innerWidth + 1, l: r.left, rr: r.right, clipped: [...bar.querySelectorAll('.sel-layer .sel-btn')].filter(x => x.scrollWidth > x.clientWidth + 1).length }; });
  ok('phone: five buttons fit', !fit.wide && fit.l >= 0 && fit.rr <= 391 && fit.clipped === 0, JSON.stringify(fit));
  await p.locator('#selBar').screenshot({ path: root + '/art3/cycle_bar_phone.png' });
  ok('no page errors', !errs.length, errs.join('|'));
  console.log(R.join('\n')); await b.close(); })();
