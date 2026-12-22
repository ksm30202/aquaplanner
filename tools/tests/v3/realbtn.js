// the public photo-look button: switches the look, keeps the tank (plants, fish, day), switches back
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const vp of [{ width: 400, height: 760 }, { width: 1200, height: 800 }]) { const ctx = await b.newContext({ viewport: vp }); await attach(ctx);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://sj.test/?real=0'); await p.waitForTimeout(1500);
    if (vp.width === 400) { const s0 = () => p.evaluate(() => ({ ex: !document.getElementById('exampleBar').hidden, saved: !!localStorage.getItem('aquarium_sim_save_v2'), real: window.__SJ.REAL_FX, badge: !!document.getElementById('devRealBadge') })); await p.click('[data-look=photo]'); await p.waitForTimeout(7000); console.log('example kept', JSON.stringify(await s0())); await p.screenshot({ path: 'ux/look_ex.png' }); await p.click('[data-look=draw]'); await p.waitForTimeout(2500); }
    await p.evaluate(() => { const SJ = window.__SJ; SJ.applySetupPreset('intermediate', true); SJ.state.simDay = 17; });
    const snap = () => p.evaluate(() => { const S = window.__SJ.state; return { real: !!window.__SJ.REAL_FX, plants: S.plantItems.length, nz: S.plantItems.filter(i => i.nz != null).length, fish: Object.values(S.stockCounts).reduce((a, c) => a + c, 0), day: S.simDay, tank: S.tankPresetId, vis: !!document.getElementById('lookSwitch')?.offsetParent, badge: !!document.getElementById('devRealBadge'), ex: !document.getElementById('exampleBar').hidden, saved: !!localStorage.getItem('aquarium_sim_save_v2'), toast: document.querySelector('#toast.show')?.textContent.slice(0, 20) || '', on: document.querySelector('.look-switch .on')?.textContent }; });
    const a = await snap(); await p.evaluate(() => document.querySelector('[data-look=photo]').click()); await p.waitForTimeout(3000); const c = await snap();
    await p.screenshot({ path: `ux/realbtn_${vp.width}.png` });
    await p.evaluate(() => document.querySelector('[data-look=draw]').click()); await p.waitForTimeout(3000); const d = await snap();
    console.log(vp.width, JSON.stringify(a), '\n  ->', JSON.stringify(c), '\n  ->', JSON.stringify(d)); await ctx.close(); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
