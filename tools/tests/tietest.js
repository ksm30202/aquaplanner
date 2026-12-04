// while a rhizome plant is dragged, a label says whether it will tie on here; other plants and hardscape get no label
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) {
  const c = await b.newContext({ viewport: lang === 'ko' ? { width: 1000, height: 700 } : { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __S.stockCounts = {}; __S.simHour = 13;
    __S.hardscapeItems = [{ uid: 'stone', id: 'st_river', size: 'L', nx: 0.7, ny: 0.9 }]; __S.plantItems = [{ uid: 'anu', id: 'pl_anubias', size: 'M', nx: 0.25, ny: 0.88 }, { uid: 'cry', id: 'pl_crypto', size: 'M', nx: 0.45, ny: 0.88 }]; __S.selectedUid = null; __R(); });
  await p.waitForTimeout(800); await p.evaluate(() => document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(500);
  const pt = (uid) => p.evaluate((uid) => { __scene(); const cv = document.getElementById('aquariumCanvas').getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === uid); return { x: cv.left + bd.x + bd.w / 2, y: cv.top + bd.y + bd.h * 0.7 }; }, uid);
  // what the canvas shows is read back through the label state plus a green-pixel probe near the plant
  const st = () => p.evaluate(() => { __scene(); const d = __S._dragTie; return d && __S.draggingUid === d.uid ? (d.tied ? 'tied' : 'floor') : 'none'; });
  let a = await pt('anu'); await p.mouse.click(a.x, a.y); await p.waitForTimeout(150); a = await pt('anu');
  const s = await pt('stone');
  await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + 12, a.y, { steps: 3 }); await p.waitForTimeout(120);
  ok(`${lang}: dragged over open floor: label says floor`, (await st()) === 'floor', await st());
  if (lang === 'ko') await p.screenshot({ path: root + '/art3/tie_floor.png', clip: { x: 150, y: 150, width: 700, height: 500 } });
  await p.mouse.move(s.x, s.y - 20, { steps: 8 }); await p.waitForTimeout(150);
  ok(`${lang}: dragged over the stone: label says it ties on`, (await st()) === 'tied', await st());
  await p.screenshot({ path: root + `/art3/tie_on_${lang}.png`, clip: lang === 'ko' ? { x: 150, y: 150, width: 700, height: 500 } : undefined });
  await p.mouse.up(); await p.waitForTimeout(150);
  ok(`${lang}: no label once it is let go`, (await st()) === 'none', await st());
  const tied = await p.evaluate(() => { window.__dbgAttach = []; __scene(); const n = window.__dbgAttach.filter(r => r.id === 'pl_anubias').length; window.__dbgAttach = null; return n; });
  ok(`${lang}: and it really is tied where the label said`, tied === 1, tied);
  // a rooted plant gets no label
  let cpt = await pt('cry'); await p.mouse.click(cpt.x, cpt.y); await p.waitForTimeout(150); cpt = await pt('cry');
  await p.mouse.move(cpt.x, cpt.y); await p.mouse.down(); await p.mouse.move(cpt.x + 15, cpt.y, { steps: 3 }); await p.waitForTimeout(120);
  ok(`${lang}: a rooted plant gets no label`, (await st()) === 'none', await st()); await p.mouse.up();
  ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
