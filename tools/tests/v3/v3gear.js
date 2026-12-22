// which equipment each setup shows in 3D (and optional back-view screenshots)
const { chromium } = require('playwright'); const attach = require('./serve.js');
const PR = (process.argv[2] || 'starter,starter_live,beginner,beginner_betta,beginner_shrimp,intermediate,intermediate_angel,intermediate_guppy,advanced,advanced_apisto,advanced_wildbetta,advanced_monster,n_pond,n_bitterling,n_stream,n_mandarin,w_japan,w_pygmy,w_creek,w_europe,w_australia,b_amazon,b_peat,b_wafrica,b_malawi,b_rapids,t_starter,t_beginner,t_intermediate,t_advanced').split(',');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 760, height: 560 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/3D gear/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500);
  if (process.env.LOOKV) await p.evaluate((l) => localStorage.setItem('aq_3d_look', l), process.env.LOOKV);
  for (const pr of PR) { await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), pr); await p.waitForTimeout(400);
    await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(process.env.SHOT ? 3500 : 1200);
    const s = await p.evaluate(() => window.__SJ._view3d.stats()); console.log(pr, s.gear.join(','), 'bubbles', s.bubbles, 'amp', s.surfAmp.toFixed(2));
    if (process.env.SHOT) { for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(50); } await p.waitForTimeout(800); await p.screenshot({ path: `ux/gear_${pr}.png` }); }
    await p.click('.v3-close'); await p.waitForTimeout(250); }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
