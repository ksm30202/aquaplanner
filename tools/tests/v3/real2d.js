// the 2D photo look (?real=1) on a few setups → ux/real2d_<preset>.png ; node real2d.js <presets>
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 760 } }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
  for (const pr of process.argv[2].split(',')) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(2500);
    const el = await p.$('#aquariumCanvas, canvas'); await el.screenshot({ path: `ux/real2d_${pr}.png` }); }
  console.log('errs', errs.slice(0, 3)); await b.close(); })();
