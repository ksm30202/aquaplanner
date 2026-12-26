process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1400);
 const r1 = await p.evaluate(async () => { const S = __SJ; S.applySetupPreset('beginner', true); S.ownTank?.(); S.recalcAndRenderAll(true); await new Promise(r => setTimeout(r, 4700)); const raw = localStorage.getItem('aquarium_sim_save_v2'); return { has: !!raw, len: (raw || '').length, top: raw ? Object.keys(JSON.parse(raw)).slice(0, 12).join(',') : '' }; });
 console.log(JSON.stringify(r1));
 // damage it for real, then reload
 await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('aquarium_sim_save_v2')); const d = o.data || o.state || o; d.stockCounts = { no_such_fish: 5, tr_neon: '12', tr_cardinal: -4, tr_guppy: 1e9 }; d.plantItems = [{ id: 'pl_gone', nx: 0.5, ny: 0.9, size: 1, uid: 1 }, null, ...(d.plantItems || []).slice(0, 2)]; d.lightId = 'laser'; d.tankPresetId = 'tank_gone'; localStorage.setItem('aquarium_sim_save_v2', JSON.stringify(o)); localStorage.setItem('aq_tameo_v1', '{"trips":[null,{"date":"yesterday","fish":"fish"},{"date":"2026-10-01","place":"<img src=x onerror=window.__xss=1>","fish":[null,{"id":"zz","n":-1}]}],"dex":"all"}'); sessionStorage.removeItem('sj_undo_v1'); });
 await p.reload(); await p.waitForTimeout(1600);
 const r2 = await p.evaluate(() => { const s = __SJ.state; return { tank: s.tankPresetId, light: s.lightId, stock: JSON.stringify(s.stockCounts).slice(0, 160), plants: s.plantItems.map(i => i && i.id).join(',').slice(0, 120), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' ¦ ').slice(0, 80), toast: document.getElementById('toast').innerText.slice(0, 80) }; });
 console.log(JSON.stringify(r2));
 await p.evaluate(() => document.getElementById('btnHomeFind').click()); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-find-tab="log"]').click()); await p.waitForTimeout(500);
 console.log(await p.evaluate(() => JSON.stringify({ log: document.querySelector('#findModal .modal-body, #findBody, #findModal').innerText.replace(/\n+/g, ' ¦ ').slice(0, 420), xss: !!window.__xss })));
 await p.screenshot({ path: '../t451/x_tameo.png' }); console.log('errors', errs.join(' | ') || 'none'); await b.close(); })();
