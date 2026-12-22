// snapshot of where every piece stands and what was built, per setup and look: compare before/after a refactor
const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs');
const PR = (process.argv[3] || 'starter,starter_live,beginner_shrimp,intermediate,advanced,advanced_wildbetta,b_amazon,n_pond,w_japan,t_beginner').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 700, height: 500 } }); await attach(ctx);
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); const r = () => 0.5; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500); const out = {};
  for (const look of ['real', 'illust']) { await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), look);
    for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
      await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(look === 'real' ? 3500 : 1500);
      out[look + ':' + pr] = await p.evaluate(() => { const v = window.__SJ._view3d, s = v.stats(); delete s.frames; const st = v.sceneSig ? v.sceneSig() : null;
        return { s, st, d: v.dbg().map(c => [c.id, c.tied, c.on, c.pos, c.min, c.max]), e: v.edgeCheck() }; });
      await p.click('.v3-close'); await p.waitForTimeout(250); } }
  fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 0)); console.log('saved', Object.keys(out).length, 'errs', errs.slice(0, 3)); await b.close(); })();
