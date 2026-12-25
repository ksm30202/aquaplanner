// ↶ after a reload: steps made before it can still be undone; a shared link or another tank does not take them over
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 80000).unref(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); let bad = 0; const ok = (n, v) => { if (!v) { bad++; console.log('BAD', n); } else console.log('  ok', n); };
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
 await p.evaluate(() => { const J = __SJ; J.applySetupPreset('beginner', true); J.recalcAndRenderAll(true); J.historyReset(); }); await p.waitForTimeout(300);
 const count = () => p.evaluate(() => __SJ.state.plantItems.length), undoBtn = () => p.evaluate(() => { const u = document.getElementById('btnUndo') || document.querySelector('[data-undo], .btn-undo'); return u ? !u.disabled : null; });
 const n0 = await count(); await p.evaluate(() => { const J = __SJ; J.state.plantItems.pop(); J.recalcAndRenderAll(true); J.historyCheckpoint(); J.state.plantItems.pop(); J.recalcAndRenderAll(true); J.historyCheckpoint(); J.saveState?.(); }); await p.waitForTimeout(1200);
 ok('two plants removed', await count() === n0 - 2);
 await p.reload(); await p.waitForTimeout(1800); ok('after reload the tank is as left', await count() === n0 - 2);
 await p.evaluate(() => __SJ.historyStep(-1)); await p.waitForTimeout(300); ok('↶ once after reload brings one back', await count() === n0 - 1);
 await p.evaluate(() => __SJ.historyStep(-1)); await p.waitForTimeout(300); ok('↶ twice brings both back', await count() === n0);
 await p.evaluate(() => __SJ.historyStep(1)); await p.waitForTimeout(300); ok('↷ works after that', await count() === n0 - 1);
 // steps kept for another tank are not taken over
 await p.evaluate(() => { const J = __SJ; J.state.plantItems.pop(); J.recalcAndRenderAll(true); J.historyCheckpoint(); J.saveState?.(); }); await p.waitForTimeout(1200);
 await p.evaluate(() => { window.dispatchEvent(new Event('pagehide')); const o = JSON.parse(sessionStorage.getItem('sj_undo_v1')); o.tank = 'other|1|2|3'; window.__keep = JSON.stringify(o); for (const [t, ev] of [[window, 'pagehide'], [document, 'visibilitychange'], [window, 'unload']]) t.addEventListener(ev, () => sessionStorage.setItem('sj_undo_v1', window.__keep)); });
 await p.addInitScript(() => { try { window.__raw = sessionStorage.getItem('sj_undo_v1'); } catch (_) {} }); await p.reload(); await p.waitForTimeout(1800); console.log('stored at load:', (await p.evaluate(() => window.__raw) || 'none').slice(0, 90));
 const before = await p.evaluate(() => JSON.stringify(__SJ.state.plantItems)); await p.evaluate(() => __SJ.historyStep(-1)); await p.waitForTimeout(300); ok('a different tank takes no steps over', before === await p.evaluate(() => JSON.stringify(__SJ.state.plantItems)));
 console.log('r460u', bad, 'bad'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
