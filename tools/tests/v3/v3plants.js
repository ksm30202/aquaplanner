// swap plant ids (env IDS='["pl_x",…]', cycled over the preset's rooted plants; env FL for floaters), open 3D, shoot front / low / high
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 }, deviceScaleFactor: 1 }); await attach(ctx);
  await ctx.addInitScript(() => { try { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); } catch (_) {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.goto('http://sj.test/' + (process.env.Q || '')); await p.waitForTimeout(1500);
  await p.evaluate((id) => window.__SJ.applySetupPreset(id, true), process.argv[2] || 'intermediate'); await p.waitForTimeout(600);
  const ids = await p.evaluate(([ids, fl]) => { const S = window.__SJ, pl = S.state.plantItems, zone = (x) => (S.PLANTS || []).find(q => q.id === x.id)?.zone; let i = 0, j = 0;
    for (const x of pl) { const z = zone(x); if (z === 'fl') { if (fl.length) x.id = fl[j++ % fl.length]; } else if (ids.length && !x.tied) x.id = ids[i++ % ids.length]; }
    return pl.map(x => x.id + (x.tied ? '*' : '')).join(' '); }, [JSON.parse(process.env.IDS || '[]'), JSON.parse(process.env.FL || '[]')]);
  console.log(ids);
  await p.click('#btnView3D'); await p.waitForTimeout(6000);
  if (process.env.LOOK) { await p.click('.v3-look'); await p.waitForTimeout(500); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(4000); }
  console.log('stats', JSON.stringify(await p.evaluate(() => window.__SJ._view3d.stats())));
  if (process.env.DBG) console.log((await p.evaluate(() => window.__SJ._view3d.dbg())).map(x => JSON.stringify(x)).join('\n'));
  const tag = process.env.TAG || 'p'; await p.screenshot({ path: `ux/${tag}_front.png` });
  const box = await p.locator('#view3d canvas').boundingBox(); const cx = box.width / 2, cy = box.height / 2;
  for (let i = 0; i < (+process.env.ZOOM || 5); i++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(60); }
  await p.waitForTimeout(1200); await p.screenshot({ path: `ux/${tag}_zoom.png` });
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx - 120, cy + 260, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(1500); await p.screenshot({ path: `ux/${tag}_high.png` });
  console.log('errs', errs); await b.close(); })();
