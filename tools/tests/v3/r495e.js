process.env.SJ_HOME = 'simple';
// editing by hand inside the shop in the simple home, then home again. node r495e.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  let bad = 0;
  const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, x); } else console.log('  ok', nm, x); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const st = () => p.evaluate(() => {
    const s = __SJ.state, t = document.getElementById('toast');
    const vis = e => e && e.getClientRects().length > 0;
    return {
      fish: Object.values(s.stockCounts).reduce((a, b) => a + b, 0), plants: s.plantItems.length, hard: s.hardscapeItems.length,
      sel: vis(document.getElementById('selBar')) ? [...document.querySelectorAll('#selBar [data-sel-act]')].filter(vis).map(e => e.dataset.selAct).join(',') : '',
      toast: t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 110) : '',
      card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' | ').slice(0, 70),
      shop: document.body.classList.contains('in-shop'), tab: s.mainTab,
      notice: (document.getElementById('shopNotice')?.innerText || '').replace(/\n+/g, ' | ').slice(0, 90),
      modal: document.querySelector('.modal-backdrop.open')?.id || ''
    };
  });
  const tap = async (sel, nth = 0) => {
    const h = (await p.$$(sel))[nth];
    if (!h) return false;
    await h.scrollIntoViewIfNeeded(); await wt(150);
    const bx = await h.boundingBox();
    if (!bx) return false;
    const hit = await p.evaluate(([x, y, sel, nth]) => {
      const e = document.elementFromPoint(x, y), t = document.querySelectorAll(sel)[nth];
      return !!e && (e === t || t.contains(e)) ? '' : (e ? (e.id || e.className || e.tagName).toString().slice(0, 40) : 'nothing');
    }, [bx.x + bx.width / 2, bx.y + bx.height / 2, sel, nth]);
    if (hit) console.log(`   (covered: ${sel} is under ${hit})`);
    if (mob) await p.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); else await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2);
    await wt(450);
    return !hit;
  };
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(600);
  ok('Edit opens the shop', await tap('[data-sh="layout"]') && (await st()).shop, JSON.stringify(await st()));
  // livestock tab: +1 on the first card, then -1
  await p.evaluate(() => __SJ.openShop('fish', 'fish')); await wt(600);
  let a = await st();
  ok('+1 reachable', await tap('#tabContent [data-fish-delta="1"]'));
  let s = await st();
  ok('one animal more', s.fish === a.fish + 1, JSON.stringify(s));
  await p.screenshot({ path: '../t451/e_1.png' });
  if (await p.$('#tabContent [data-fish-delta="-1"]')) {
    ok('-1 reachable', await tap('#tabContent [data-fish-delta="-1"]'));
    s = await st(); ok('back to the number before', s.fish === a.fish, JSON.stringify(s));
  } else console.log('   (no -1 button on the list)');
  for (let i = 0; i < 12; i++) await tap('#tabContent [data-fish-delta="1"]', 3);
  s = await st(); console.log('   after +12 of the 4th species:', JSON.stringify({ fish: s.fish, toast: s.toast, notice: s.notice }));
  await p.evaluate(() => document.getElementById('btnUndo')?.click()); await wt(400);
  const u = await st(); ok('undo takes a step back', u.fish < s.fish, `${s.fish}→${u.fish}`);
  // plants & rocks tab: add one, select on the canvas, delete, undo
  await p.evaluate(() => __SJ.openShop('layout', 'layout')); await wt(600);
  a = await st();
  ok('add a plant or stone', await tap('#tabContent [data-layout-delta="1"]'));
  s = await st(); ok('one item more', s.plants + s.hard === a.plants + a.hard + 1, JSON.stringify(s));
  if (!s.sel) {
    const pos = await p.evaluate(() => { const r = document.querySelector('.canvas-shell canvas').getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.75 }; });
    if (mob) await p.touchscreen.tap(pos.x, pos.y); else await p.mouse.click(pos.x, pos.y);
    await wt(500); s = await st();
  }
  ok('an item is selected and its bar shows', !!s.sel, JSON.stringify(s));
  await p.screenshot({ path: '../t451/e_2.png' });
  if (s.sel) {
    const n0 = s.plants + s.hard;
    ok('delete reachable', await tap('#selBar [data-sel-act="delete"]'));
    s = await st(); ok('deleted', s.plants + s.hard === n0 - 1, JSON.stringify(s));
    await p.evaluate(() => document.getElementById('btnUndo')?.click()); await wt(400);
    s = await st(); ok('undo brings it back', s.plants + s.hard === n0, JSON.stringify(s));
  }
  await p.evaluate(() => window.scrollTo(0, 0));
  ok('Home button reachable', await tap('#btnShopBack'));
  s = await st(); ok('home card shows the new numbers', !s.shop && new RegExp(String(s.fish)).test(s.card), JSON.stringify(s));
  await p.screenshot({ path: '../t451/e_3.png' });
  await p.reload(); await wt(2000);
  const r = await st(); ok('reload keeps it', r.fish === s.fish && r.plants === s.plants && r.hard === s.hard, JSON.stringify(r));
  console.log('r495e', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
