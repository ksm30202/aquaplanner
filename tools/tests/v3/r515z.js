process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1400);
 await p.evaluate(async () => { const S = __SJ; S.applySetupPreset('beginner', true); S.ownTank?.(); S.recalcAndRenderAll(true); await new Promise(r => setTimeout(r, 4700)); });
 for (const [k, v] of [['tankPresetId', 'tank_gone'], ['lightId', 'laser'], ['heaterId', 'sun'], ['substrateId', 'gold'], ['selectedFilterIds', ['x1']], ['co2Mode', 'nitro'], ['airPumpId', 'zz'], ['wavePumpId', 'zz'], ['coolerId', 'zz'], ['baskLampId', 'zz']]) {
  await p.evaluate(([k, v]) => { const o = JSON.parse(localStorage.getItem('aquarium_sim_save_v2')); o[k] = v; localStorage.setItem('aquarium_sim_save_v2', JSON.stringify(o)); sessionStorage.removeItem('sj_undo_v1'); }, [k, v]);
  await p.reload(); await p.waitForTimeout(1500);
  const r = await p.evaluate((k) => { const S = __SJ, s = S.state, c = s.computed; const d = S.getTankDims(); S.openShop('edit', k === 'tankPresetId' ? 'tank' : k === 'substrateId' ? 'substrate' : 'gear'); const txt = document.getElementById('tabContent').innerText; const junk = (txt.match(/NaN|undefined|Infinity|\[object/g) || []).join(','); document.getElementById('btnShopBack')?.click(); document.querySelector('[data-list-open]')?.click(); const lt = document.getElementById('listBody').innerText; const lj = (lt.match(/NaN|undefined|Infinity|\[object/g) || []).join(','); document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); return { now: JSON.stringify(s[k]), dims: d.w + '×' + d.d + '×' + d.h, netL: c.netL, temp: c.temp, junk, lj, toast: document.getElementById('toast').innerText.slice(0, 50) }; }, k);
  console.log(k, '=', JSON.stringify(v), '→', JSON.stringify(r), errs.length ? 'ERR ' + errs.splice(0).join(' | ') : '');
  await p.evaluate(async () => { __SJ.applySetupPreset('beginner', true); await new Promise(r => setTimeout(r, 4700)); });
 }
 await b.close(); })();
