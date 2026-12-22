// a share link keeps each plant's front-to-back place: build the payload, apply it, compare nz
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext(); await attach(ctx); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => { const SJ = window.__SJ; const has = ['buildSharePayload', 'applySharePayload'].map(k => typeof SJ[k]); if (has.some(t => t !== 'function')) return { has };
    SJ.applySetupPreset('intermediate', true); const before = SJ.state.plantItems.map(i => [i.id, i.nx, i.nz]); const pl = JSON.parse(JSON.stringify(SJ.buildSharePayload()));
    SJ.applySetupPreset('starter', true); SJ.applySharePayload(pl); const after = SJ.state.plantItems.map(i => [i.id, i.nx, i.nz]);
    let same = 0, withNz = 0; before.forEach((x, i) => { if (x[2] != null) withNz++; const y = after[i]; if (y && y[0] === x[0] && (x[2] == null ? y[2] == null : Math.abs(y[2] - x[2]) < 0.002)) same++; });
    return { plants: before.length, withNz, same, len: JSON.stringify(pl).length }; }))); console.log('errs', errs); await b.close(); })();
