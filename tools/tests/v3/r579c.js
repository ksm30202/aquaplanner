// press every visible control of each shop tab that leaves the tank as it is (－ at 0, choosing what is chosen): ↷ must stay and ↶ must take back the last real edit. node r579c.js <w>
process.env.SJ_HOME = 'simple'; const { chromium } = require('playwright'); const attach = require('./serve.js'); const W = +process.argv[2] || 390;
(async () => { const b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: 800 }, locale: 'ko', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message));
  await c.addInitScript(() => { for (const k of ['done', 'sim', 'shop', 'more', 'preset', 'list', 'full']) localStorage.setItem('aq_tour_' + k, '1'); for (const t of ['fish', 'plants', 'hardscape', 'substrate', 'gear', 'tank', 'light', 'layout']) localStorage.setItem('aq_tour_tab_' + t, '1'); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1000);
  await p.evaluate(() => { const J = __SJ; J.applySetupPreset('beginner', true); J.state.paused = true; J.recalcAndRenderAll(true); });
  let n = 0, bad = 0; for (const mode of ['fish', 'layout']) { await p.evaluate(m => __SJ.openShop(m), mode); await p.waitForTimeout(300);
    const tabs = await p.evaluate(() => [...document.querySelectorAll('[data-shop-tab]')].filter(e => e.getClientRects().length).map(e => e.dataset.shopTab));
    for (const t of tabs.length ? tabs : ['']) { if (t) await p.evaluate(t => document.querySelector(`[data-shop-tab="${t}"]`)?.click(), t); await p.waitForTimeout(150);
      const r = await p.evaluate(async () => { const J = __SJ, S = J.state, out = [], wait = ms => new Promise(r => setTimeout(r, ms)); const clean = o => Object.fromEntries(Object.entries(o || {}).filter(q => q[1] > 0).sort());
        const K = ['tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'selectedFilterIds', 'heaterId', 'coolerId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'wavePumpId', 'baskLampId', 'waterLevel', 'roomTemp', 'lightSpots', 'airStone', 'nightMode', 'lightForceOn', 'photoStart', 'liquidFert', 'hardscapeItems', 'plantItems'];
        const snap = () => JSON.stringify([K.map(k => S[k]), clean(S.stockCounts)]); const undo = document.getElementById('btnUndo'), redo = document.getElementById('btnRedo');
        const sel = '.cnt-btn,[data-substrate],[data-tank-preset],[data-filter-id],[data-heater-id],[data-cooler-id],[data-light-id],[data-air-id],[data-gear-step]'; const count = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length).length; let tried = 0, quiet = 0;
        for (let i = 0; i < Math.min(count, 60); i++) { S.waterLevel = S.waterLevel === 80 ? 82 : 80; J.recalcAndRenderAll(true); undo.click(); if (redo.disabled) { out.push('no redo to start with'); break; }
          const e = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length)[i]; if (!e || e.disabled) continue; const a = snap(), d = JSON.stringify({ ...e.dataset }).slice(0, 80); e.click(); await wait(15); document.querySelector('#replaceConfirm [data-rc="cancel"],#replaceConfirm .btn-ghost')?.click(); tried++;
          J.recalcAndRenderAll(true); if (snap() === a) { quiet++; if (redo.disabled) out.push('redo lost by ' + d); } }
        return { count, tried, quiet, out }; });
      n += r.quiet; bad += r.out.length; console.log(mode, t, 'controls', r.count, 'tried', r.tried, 'no change', r.quiet, r.out.slice(0, 5).join(' | ')); } }
  console.log('w', W, 'checked', n, 'bad', bad); await b.close(); })();
