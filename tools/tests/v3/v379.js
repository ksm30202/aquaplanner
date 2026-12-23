// r379: start view fits, gear dragging, 3D picture. node v379.js
const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const [w, h, lang] = (process.argv[2] || '390x844xko').split('x'); const phone = +w < 600;
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, locale: { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP' }[lang || 'ko'], hasTouch: phone, isMobile: phone, deviceScaleFactor: 1, acceptDownloads: true }); await attach(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'warning' && /3D|gear/.test(m.text()) && errs.push(m.text()));
  await p.goto(`http://sj.test/${lang === 'ko' || !lang ? '' : lang + '/'}`); await p.waitForTimeout(1500); await p.screenshot({ path: `ux/r379_home_${w}_${lang}.png` });
  await p.evaluate(() => { const S = window.__SJ; S.applySetupPreset('intermediate', true); const s = S.state; s.selectedFilterIds = ['eheim_2213']; const T = (t) => S.FILTERS.find(f => f.type === t)?.id; s.selectedFilterIds = [T('canister'), T('hob'), T('sponge')].filter(Boolean); s.airPumpId = 'air_1'; const ap = S.AIR_PUMPS?.find(a => a.id !== 'none'); if (ap) s.airPumpId = ap.id; const wp = S.WAVE_PUMPS?.find(a => a.id !== 'none'); if (wp) s.wavePumpId = wp.id; s.co2Mode = 'diy'; S.recalcAndRenderAll(true); });
  await p.click(await p.locator('#btnLook3D').isVisible() ? '#btnLook3D' : '#btnView3D'); await p.waitForSelector('#view3d canvas', { timeout: 60000 }); await p.waitForTimeout(2500); await p.screenshot({ path: `ux/r379_3d_${w}_${lang}.png` });
  const c = await p.evaluate(() => window.__SJ._view3d.corners()); console.log('corner extent x', Math.max(...c.map(v => Math.abs(v[0]))).toFixed(2), 'y', Math.min(...c.map(v => v[1])).toFixed(2), Math.max(...c.map(v => v[1])).toFixed(2));
  await p.click('.v3-move'); await p.waitForTimeout(400); console.log('hint fits', await p.evaluate(() => { const r = document.querySelector('.v3-hint').getBoundingClientRect(); return [r.left | 0, r.right | 0, innerWidth]; }));
  const list = async () => p.evaluate(() => window.__SJ._view3d.gearAt()); let g = await list(); console.log('gear', g.map(q => `${q.t}${q.part || ''}@${q.x.toFixed(0)}`).join(' '));
  for (const [t, part, dx, dy] of [['heater', '', -0.25, 0], ['hob', '', 0.2, 0], ['sponge', '', 0.3, 0], ['canister', 'out', 0.6, 0], ['co2', '', -0.2, 0], ['wave', '', 0.8, 0.1], ['air', '', -0.2, 0]]) {
    const q = await p.evaluate(([t, part]) => window.__SJ._view3d.gearGrab(t, part), [t, part]); if (!q) { console.log(t, 'absent'); continue; }
    const yy = t === 'hob' || t === 'canister' || t === 'heater' || t === 'co2' ? await p.evaluate(() => 0) : 0; const W = +w; let sx = q.sx, sy = q.sy;
    await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + dx * W * 0.5, sy + dy * 100, { steps: 4 }); await p.waitForTimeout(200); await p.mouse.move(sx + dx * W * 0.8, sy + dy * 200, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500);
    const n = (await list()).find(z => z.t === t && (z.part || '') === part); console.log(t + part, q.x.toFixed(1), '->', n?.x.toFixed(1), t === 'wave' ? `y ${q.y.toFixed(1)} -> ${n?.y.toFixed(1)}` : ''); }
  console.log(JSON.stringify(await p.evaluate(() => ({ P: window.__SJ.state.filterPositions, wave: window.__SJ.state.wavePump, st: (({ jets, bubbles, gear }) => ({ jets, bubbles, gear }))(window.__SJ._view3d.stats()) }))));
  await p.screenshot({ path: `ux/r379_moved_${w}_${lang}.png` });
  const url = await p.evaluate(() => window.__SJ._view3d.shot().toDataURL('image/jpeg', 0.9)); fs.writeFileSync(`ux/r379_shot_${w}_${lang}.jpg`, Buffer.from(url.split(',')[1], 'base64'));
  if (!phone) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.click('.v3-shot')]); console.log('download', d.suggestedFilename()); }
  await p.waitForTimeout(500); await p.screenshot({ path: `ux/r379_after_${w}_${lang}.png` }); await p.click('.v3-close'); await p.waitForTimeout(500); await p.screenshot({ path: `ux/r379_2d_${w}_${lang}.png` });
  // undo brings the devices back; the finder arrives late and still opens
  const u = await p.evaluate(() => { const S = window.__SJ, a = JSON.stringify(S.state.filterPositions); document.getElementById('btnUndo')?.click(); return a !== JSON.stringify(S.state.filterPositions) || JSON.stringify(S.state.wavePump); }); console.log('undo', u, 'find loaded', await p.evaluate(() => !!window.__SJ.initFind));
  console.log('errs', errs); await b.close(); })();
