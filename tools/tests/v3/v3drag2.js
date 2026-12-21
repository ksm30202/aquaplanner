// in arrange mode, try drags from a grid of points; count how many moved a piece (models, grown wood, plants)
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate((pr) => window.__SJ.applySetupPreset(pr, true), process.argv[2] || 'intermediate'); await p.waitForTimeout(600);
  await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 30000 }); await p.waitForTimeout(2500);
  await p.click('.v3-move');
  const snap = () => p.evaluate(() => JSON.stringify([...(window.__SJ.state.plantItems||[]), ...(window.__SJ.state.hardscapeItems||[])].map(i => [i.id, i.nx, i.nz])));
  const box = await p.locator('#view3d canvas').boundingBox(); const moved = new Set(); let tries = 0;
  for (let gy = +(process.env.Y0||0.5); gy <= +(process.env.Y1||0.75); gy += +(process.env.ST||0.05)) for (let gx = +(process.env.X0||0.3); gx <= +(process.env.X1||0.75); gx += +(process.env.ST||0.05)) {
    const a = await snap(); const x = box.x + box.width * gx, y = box.y + box.height * gy; tries++;
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 4, y + 3); await p.mouse.move(x + 8, y + 6); await p.mouse.up();
    const bb = await snap(); if (a !== bb) { const A = JSON.parse(a), B = JSON.parse(bb); A.forEach((v, i) => { if (JSON.stringify(v) !== JSON.stringify(B[i])) moved.add(v[0]); }); }
  }
  console.log('tries', tries, 'moved kinds', [...moved].join(','), 'errs', errs.slice(0, 3)); await b.close(); })();
