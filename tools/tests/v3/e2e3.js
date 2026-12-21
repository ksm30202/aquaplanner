const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs');
let pass = 0, fail = 0; const log = []; const ok = (c, m, x = '') => { if (c) pass++; else { fail++; log.push('FAIL ' + m + ' ' + x); } };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  const S = (f, a) => p.evaluate(f, a);
  const click = async (sel, wait = 250) => { const l = p.locator(sel).first(); if (!(await l.count())) return false; await l.evaluate(e => { e.scrollIntoView({ block: 'center' }); e.click(); }); await p.waitForTimeout(wait); return true; };
  const open = () => S(() => [...document.querySelectorAll('.modal-backdrop.open, .pa-sheet:not([hidden]), [role=dialog]:not([hidden])')].map(e => e.id).join(','));
  const esc = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(150); await S(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'))); };
  const dl = async (sel) => { try { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }), click(sel, 100)]); const f = await d.path(); return { name: d.suggestedFilename(), size: fs.statSync(f).size, path: f }; } catch (e) { return null; } };
  await p.goto('http://sj.test/'); await p.waitForTimeout(2000);
  await S(() => window.__SJ.applySetupPreset('intermediate', true)); await p.waitForTimeout(300);
  // --- simulation tools
  await click('#btnMoreTools', 300);
  for (const id of ['btnFeed', 'btnScrapeAlgae', 'btnWaterChange', 'btnTrim', 'btnFilterClean', 'btnBacteria']) { const e0 = errs.length; ok(await click('#' + id, 300), id); ok(errs.length === e0, id + ' no error'); }
  ok(await click('#btnTimeOpen', 300), 'time panel'); const d0 = await S(() => window.__SJ.state.simDay);
  await click('#btnStep24', 300); ok((await S(() => window.__SJ.state.simDay)) === d0 + 1, '+1 day');
  await click('#btnStep168', 600); ok((await S(() => window.__SJ.state.simDay)) === d0 + 8, '+7 days');
  await click('#btnAutoSim', 2500); const h1 = await S(() => window.__SJ.state.simDay * 24 + window.__SJ.state.simHour); await p.waitForTimeout(2000);
  ok((await S(() => window.__SJ.state.simDay * 24 + window.__SJ.state.simHour)) > h1, 'fast-forward runs'); await click('#btnAutoSim', 300);
  await click('#btnResetDay', 300); ok((await S(() => window.__SJ.state.simDay)) === 1, 'back to Day 1');
  for (const id of ['btnRealTime', 'btnBreeding', 'btnRealMode', 'btnAutoCare']) { const t0 = await S((i) => document.getElementById(i).textContent, id); await click('#' + id, 200); ok((await S((i) => document.getElementById(i).textContent, id)) !== t0, id + ' toggles'); await click('#' + id, 200); }
  ok(await click('#btnPreview', 600), 'preview'); ok(await S(() => !!document.querySelector('.preview-bar:not([hidden]), #previewBar:not([hidden]), [data-pv-days]')), 'preview UI');
  await click('[data-pv-close]', 300);
  ok(await click('#btnReport', 400), 'report'); ok(await S(() => !document.getElementById('reportSheet').hidden), 'report sheet open');
  await click('[data-report-close]', 200);
  ok(await click('#btnTankInfo', 400), 'tank info'); ok((await open()).length > 0, 'tank info modal'); await esc();
  // light bar
  ok(await click('#lightStatusBadge', 300), 'light badge'); for (const m of ['on', 'off', 'auto']) ok(await click(`[data-light-mode="${m}"]`, 200), 'light ' + m); await esc();
  // --- buy list
  ok(await click('#btnHomeList', 500), 'buy list'); const nb = await S(() => document.querySelectorAll('[data-buy-chk]').length); ok(nb > 3, 'buy rows', nb);
  const hrefs = await S(() => [...document.querySelectorAll('#listModal a[href], .buy-row a[href]')].map(a => a.href)); ok(hrefs.length > 3 && hrefs.every(h => /^https:\/\//.test(h)), 'buy links https', hrefs.length);
  await click('[data-buy-chk]', 200); ok(await S(() => document.querySelectorAll('[data-buy-chk]:checked, [data-buy-chk].on, [data-buy-chk][aria-checked=true]').length >= 1), 'buy check');
  ok(await click('[data-list-act="copy"]', 300), 'buy copy'); const clip = await S(() => navigator.clipboard.readText().catch(() => '')); ok(clip.length > 20, 'clipboard has list', clip.length);
  await click('[data-list-act="close"]', 200); await esc();
  // --- share
  ok(await click('#btnHomeShare', 500), 'share open'); ok(await click('[data-share-act="copy"]', 400), 'copy link');
  const link = await S(() => navigator.clipboard.readText().catch(() => '')); ok(/#s=|[?&]s=/.test(link), 'share link copied', link.slice(0, 60));
  const img = await dl('[data-share-act="image"]'); ok(img && img.size > 5000, 'share image download', JSON.stringify(img));
  await click('[data-share-act="text"]', 300); const txt = await S(() => navigator.clipboard.readText().catch(() => '')); ok(txt.length > 30 && !/undefined|NaN/.test(txt), 'spec text', txt.slice(0, 40));
  await esc();
  if (/#s=/.test(link)) { const p2 = await ctx.newPage(); const e2 = []; p2.on('pageerror', e => e2.push(e.message));
    await p2.goto(link.replace(/^https?:\/\/[^/]+/, 'http://sj.test')); await p2.waitForTimeout(2500);
    const r = await p2.evaluate(() => ({ fish: Object.values(window.__SJ.state.stockCounts).reduce((a, n) => a + n, 0), modal: !!document.querySelector('#shareModal.open') }));
    ok(r.fish > 0 || r.modal, 'shared link opens setup', JSON.stringify(r));
    if (r.modal) { await p2.evaluate(() => document.querySelector('[data-share-act="import"]').click()); await p2.waitForTimeout(500); ok(await p2.evaluate(() => Object.values(window.__SJ.state.stockCounts).reduce((a, n) => a + n, 0) > 0), 'import shared'); }
    ok(e2.length === 0, 'shared page no errors', e2.join('|')); await p2.close(); }
  // --- slots, save/load, backup
  ok(await click('#btnHomeSlots', 500), 'slots open');
  const nSlots0 = await S(() => document.querySelectorAll('[data-slot-act="del"]').length);
  const f = p.locator('[data-slot-create] input').first(); if (await f.count()) { await f.fill('테스트 어항'); await S(() => document.querySelector('[data-slot-create]').requestSubmit()); await p.waitForTimeout(400); }
  ok((await S(() => document.querySelectorAll('[data-slot-act="del"]').length)) === nSlots0 + 1, 'slot created');
  const bk = await dl('[data-slot-act="bk-out"]'); ok(bk && bk.size > 200, 'backup file', JSON.stringify(bk && { n: bk.name, s: bk.size }));
  await esc();
  await S(() => window.__SJ.applySetupPreset('first_betta', true)).catch(() => {}); 
  ok(await click('#btnHdrMenu', 300), 'menu'); ok(await click('#btnSaveLocal', 300), 'save'); await esc();
  const saved = await S(() => Object.keys(localStorage).length); ok(saved > 0, 'localStorage used', saved);
  if (bk) { await click('#btnHdrMenu', 300); const ch = p.waitForEvent('filechooser', { timeout: 3000 }).catch(() => null); await click('#btnBackupIn', 200); const fc = await ch;
    if (fc) { await fc.setFiles(bk.path); await p.waitForTimeout(800); ok(!errs.some(e => /backup/i.test(e)), 'backup restore no error'); } else ok(false, 'backup file chooser'); await esc(); }
  // --- reload persistence
  const before = await S(() => JSON.stringify(window.__SJ.state.stockCounts)); await p.reload(); await p.waitForTimeout(2000);
  ok((await S(() => JSON.stringify(window.__SJ.state.stockCounts))) === before, 'state persists after reload');
  console.log(log.join('\n')); console.log(`e2e3 pass=${pass} fail=${fail}`, 'pageerrors', errs.length, errs.slice(0, 5)); await b.close(); })();
