const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 860, height: 600 } }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }));
  const p = await ctx.newPage(); p.on('console', m => { if (/error|warn|THREE/i.test(m.type() + m.text()) && !/GPU stall/.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__SJ.applySetupPreset('intermediate', true)); await p.waitForTimeout(500);
  await p.click('#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 30000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => { const d = window.__SJ._view3d._dbg; const out = [];
    for (const so of d.solids) { if (so.alpha) continue; for (const m of so.ms) out.push({ vis: m.visible, mat: m.material.type, map: !!m.material.map, img: m.material.map?.image ? [m.material.map.image.width, m.material.map.image.height] : null, fc: m.frustumCulled, bs: m.geometry.boundingSphere && m.geometry.boundingSphere.radius, attrs: Object.keys(m.geometry.attributes), norm: m.geometry.attributes.position.normalized, arr: m.geometry.attributes.position.array.constructor.name, parentChain: (() => { let o = m, n = []; while (o) { n.push(o.type + (o.visible ? '' : '!hid') + JSON.stringify(o.scale.toArray().map(v=>+v.toFixed(3)))); o = o.parent; } return n.join('<'); })() }); }
    return out; });
  console.log(JSON.stringify(r).slice(0,100));
  await p.screenshot({ path: 'ux/dm1.png' });
  await p.evaluate(() => { const d = window.__SJ._view3d._dbg; for (const so of d.solids) if (!so.alpha) for (const m of so.ms) { m.material = new d.THREE.MeshBasicMaterial({ color: 0xff0000, depthTest: false }); m.renderOrder = 999; } });
  await p.waitForTimeout(600); await p.screenshot({ path: 'ux/dm2.png' });
  await b.close(); })();
