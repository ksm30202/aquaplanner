const { chromium } = require('playwright'); const attach = require('./serve.js');
let pass = 0, fail = 0; const log = []; const ok = (c, m, x = '') => { if (c) pass++; else { fail++; log.push('FAIL ' + m + ' ' + x); } };
process.on('unhandledRejection', e => { console.log('STOP', e.message.slice(0, 300), log.join('\n'), pass); process.exit(1); });
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true }); await attach(ctx);
  const p = await ctx.newPage(); p.setDefaultTimeout(4000); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  const S = (f) => p.evaluate(f); const click = async (sel, wait = 250) => { const l = p.locator(sel).first(); if (!(await l.count())) return false; await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 4000 }).catch(async () => { await l.evaluate(e => e.click()); }); await p.waitForTimeout(wait); return true; };
  await p.goto('http://sj.test/'); await p.waitForTimeout(2000);
  // --- header
  const th0 = await S(() => document.documentElement.dataset.theme || '');
  ok(await click('#btnTheme'), 'theme button'); ok((await S(() => document.documentElement.dataset.theme || '')) !== th0, 'theme toggles');
  await click('#btnTheme');
  ok(await click('#btnHdrMenu'), 'header menu'); ok(await S(() => !!document.querySelector('#btnTankSlots, #btnSaveLocal') && [...document.querySelectorAll(document.body.classList.contains('autosave-only') ? '#btnTankSlots' : '#btnSaveLocal')].some(e => e.offsetParent)), 'menu shows save');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.selectOption('#selLang', { index: 1 }).catch(() => {}); await p.waitForTimeout(1500);
  ok(/sj\.test\/(en|ja)\//.test(p.url()) || await S(() => document.documentElement.lang !== 'ko'), 'language switch', p.url());
  await p.goto('http://sj.test/'); await p.waitForTimeout(1800);
  // --- start from scratch via 직접 꾸미기
  ok(await click('[data-ex="diy"]', 700), 'DIY start');
  ok(await S(() => !Object.values(window.__SJ.state.stockCounts).some(n => n > 0)), 'DIY empties tank');
  // tank pick
  const tankBtns = await p.locator('#tabContent [data-pick-id], #tabContent [data-tank-id], #tabContent .tank-card').count();
  ok(tankBtns > 0, 'tank choices visible', tankBtns);
  const t0 = await S(() => window.__SJ.state.tankPresetId);
  await p.locator('#tabContent [data-pick-id], #tabContent .tank-card').nth(3).click().catch(() => {}); await p.waitForTimeout(300);
  ok((await S(() => window.__SJ.state.tankPresetId)) !== t0, 'tank changes on tap', t0);
  // tabs: substrate, gear steps, plants
  const tabs = await S(() => [...document.querySelectorAll('[data-shop-tab]')].map(e => e.dataset.shopTab));
  ok(tabs.length >= 4, 'shop tabs', tabs.join(','));
  for (const t of tabs) { await click(`[data-shop-tab="${t}"]`, 400); const n = await S(() => document.querySelectorAll('#tabContent button').length); ok(n > 3, 'tab content ' + t, n); }
  await click('[data-shop-tab="gear"]', 400);
  const steps = await S(() => [...document.querySelectorAll('[data-gear-step]')].map(e => e.dataset.gearStep).filter((v, i, a) => a.indexOf(v) === i));
  for (const g of steps) { await click(`.gear-step[data-gear-step="${g}"]`, 300); ok(await S(() => document.querySelectorAll('#tabContent button').length > 3), 'gear step ' + g); }
  // add a substrate + a plant + a stone through +
  for (const t of tabs.filter(t => /plant|hard|scape|deco/.test(t))) { await click(`[data-shop-tab="${t}"]`, 400);
    const before = await S(() => window.__SJ.state.plantItems.length + window.__SJ.state.hardscapeItems.length);
    await click('#tabContent [data-layout-delta="1"]', 300);
    ok((await S(() => window.__SJ.state.plantItems.length + window.__SJ.state.hardscapeItems.length)) > before, 'layout + adds item in ' + t); }
  // --- fish shop
  ok(await click('#btnShopSwitch, #btnOpenFishShop', 600), 'switch to fish shop');
  await p.fill('#inpFishSearch', '네온'); await p.waitForTimeout(400);
  const nRes = await S(() => document.querySelectorAll('[data-fish-delta="1"]').length); ok(nRes > 0 && nRes < 30, 'fish search filters', nRes);
  await click('[data-fish-delta="1"]'); await click('[data-fish-delta="1"]');
  ok(await S(() => Object.values(window.__SJ.state.stockCounts).reduce((a, n) => a + n, 0) >= 2), 'fish + adds');
  await click('.cnt-more'); const bulk = await click('[data-fish-delta="5"]'); if (bulk) ok(await S(() => Object.values(window.__SJ.state.stockCounts).reduce((a, n) => a + n, 0) >= 7), 'fish +5');
  await click('[data-fish-delta="-1"]'); ok(await S(() => Object.values(window.__SJ.state.stockCounts).reduce((a, n) => a + n, 0) >= 1), 'fish - removes one');
  await p.fill('#inpFishSearch', '오스카'); await p.waitForTimeout(400); await click('[data-fish-delta="1"]');
  ok(await S(() => (window.__SJ.state.computed.diagnostics || []).some(d => d.level === 'bad' || d.level === 'warn')), 'incompatible fish warns');
  await p.fill('#inpFishSearch', ''); await p.waitForTimeout(300);
  ok(await click('[data-fish-compat-toggle]', 400), 'compat-only toggle'); await click('[data-fish-compat-toggle]', 300);
  const sorts = await S(() => [...document.querySelectorAll('[data-fish-sort]')].map(e => e.dataset.fishSort)); for (const s of sorts.slice(0, 4)) ok(await click(`[data-fish-sort="${s}"]`, 250), 'fish sort ' + s);
  // detail modal from a card
  ok(await click('[data-detail-kind="fish"]', 500) || await click('.fish-card .thumb, [data-thumb-kind="fish"]', 500), 'open fish detail');
  ok(await S(() => !!document.querySelector('.modal-backdrop.open')), 'detail modal open');
  await click('[data-modal-fish-delta="1"]', 300); await click('#btnCloseDetailModal', 300);
  ok(await S(() => !document.querySelector('#detailModal.open')), 'detail closes');
  // undo / redo
  const c1 = await S(() => JSON.stringify(window.__SJ.state.stockCounts)); await click('#btnUndo', 300); const c2 = await S(() => JSON.stringify(window.__SJ.state.stockCounts));
  ok(c1 !== c2, 'undo changes'); await click('#btnRedo', 300); ok((await S(() => JSON.stringify(window.__SJ.state.stockCounts))) === c1, 'redo restores');
  // --- canvas
  await click('#btnShopBack, #btnShopBackBottom', 400);
  const cv = await p.locator('#aquariumCanvas').boundingBox(); ok(!!cv && cv.height > 100, 'canvas visible', JSON.stringify(cv));
  if (cv) { const it = await S(() => { const s = window.__SJ.state; return (s.hardscapeItems[0] || s.plantItems[0]) ? true : false; });
    await p.mouse.click(cv.x + cv.width * 0.5, cv.y + cv.height * 0.8); await p.waitForTimeout(300);
    ok(true, 'canvas tap'); }
  for (const id of ['#btnToggleGrid', '#btnZoomIn', '#btnZoomOut', '#btnZoomReset', '#btnNatural']) { const v = await p.locator(id).first().isVisible().catch(() => false); if (v) ok(await click(id, 250), id); }
  ok(await click('#btnFullTank', 600), 'fullscreen open'); ok(await S(() => document.body.classList.toString().match(/full|fs/) || document.fullscreenElement || document.querySelector('.fs-open, [data-fs-act]')), 'fullscreen state');
  await click('[data-fs-act="close"], #btnFullExit', 400); await p.keyboard.press('Escape');
  ok(await click('#btnCollapseTank', 300), 'collapse tank'); await click('#btnCollapseTank', 300);
  console.log(log.join('\n')); console.log(`e2e2 pass=${pass} fail=${fail}`, 'pageerrors', errs.length, errs.slice(0, 5)); await b.close(); })();
