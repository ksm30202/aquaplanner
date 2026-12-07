// r184: fins move.  node fintest.js $S [shot]
const { chromium } = require('playwright'); const fs = require('fs'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const SP = (id) => (window.__SP || []).find(s => s.id === id);
    const draw = (id, warp, idle, ph) => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); x.translate(200, 150); __SWIM.warp = warp; __SWIM.idle = idle; try { __dfi(x, SP(id), 300, 150, ph); } finally { __SWIM.warp = false; __SWIM.idle = 0; } return c; };
    const px = (c) => c.getContext('2d').getImageData(0, 0, 400, 300).data;
    const top = (d) => { for (let y = 0; y < 300; y++) for (let x = 0; x < 400; x++) if (d[(y * 400 + x) * 4 + 3] > 80) return y; return 300; };
    const bot = (d) => { for (let y = 299; y >= 0; y--) for (let x = 0; x < 400; x++) if (d[(y * 400 + x) * 4 + 3] > 80) return y; return 0; };
    const diff = (a, b2, x0, x1, y0, y1) => { let n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * 400 + x) * 4; if (Math.abs(a[i] - b2[i]) + Math.abs(a[i + 1] - b2[i + 1]) + Math.abs(a[i + 2] - b2[i + 2]) + Math.abs(a[i + 3] - b2[i + 3]) > 60) n++; } return n; };
    const o = {}; const sheet = document.createElement('canvas'); sheet.width = 1600; sheet.height = 1200; const sx = sheet.getContext('2d'); sx.fillStyle = '#0b2a46'; sx.fillRect(0, 0, 1600, 1200);
    ['tr_neon', 'tr_platy', 'kr_shiri', 'tr_tiger_barb'].forEach((id, row) => { if (!SP(id)) { o[id] = null; return; }
      const st0 = px(draw(id, false, 0, 0)), st1 = px(draw(id, false, 1, 0));
      const hov = [0, 1.5, 3, 4.5].map(ph => draw(id, true, 1, ph)), cru = [0, 1.5, 3, 4.5].map(ph => draw(id, true, 0, ph));
      hov.forEach((c, k) => sx.drawImage(c, k * 400, row * 300)); if (row < 2) cru.forEach((c, k) => sx.drawImage(c, k * 400, (row + 2) * 300));
      const H = hov.map(px), C = cru.map(px);
      o[id] = { sameStill: diff(st0, st1, 0, 400, 0, 300), topStill: top(st0), topHov: Math.min(...H.map(top)), topCru: Math.min(...C.map(top)), botHov: Math.max(...H.map(bot)), botCru: Math.max(...C.map(bot)),
        moveHov: diff(H[0], H[1], 0, 400, 0, 300), moveCru: diff(C[0], C[1], 0, 400, 0, 300), hovVsCru: diff(H[0], C[0], 0, 400, 0, 300), gill: diff(H[0], H[2], 270, 300, 110, 190) }; });
    return { o, sheet: sheet.toDataURL('image/jpeg', 0.85) }; });
  if (process.argv[3] === 'shot') fs.writeFileSync(S + '/plants/fins.jpg', Buffer.from(r.sheet.split(',')[1], 'base64'));
  const ids = Object.keys(r.o).filter(i => r.o[i]);
  ok('test fish exist', ids.length >= 3, JSON.stringify(Object.keys(r.o)));
  ok('still pictures (guide, thumbnails) do not depend on the swimming state', ids.every(i => r.o[i].sameStill === 0), JSON.stringify(ids.map(i => r.o[i].sameStill)));
  ok('the fins move from frame to frame, hovering and cruising', ids.every(i => r.o[i].moveHov > 150 && r.o[i].moveCru > 60), JSON.stringify(ids.map(i => [r.o[i].moveHov, r.o[i].moveCru])));
  ok('hovering: fins raised as in the still picture; cruising: dorsal and anal fins laid lower', ids.every(i => r.o[i].topHov <= r.o[i].topStill + 2 && r.o[i].topCru > r.o[i].topHov && r.o[i].botCru <= r.o[i].botHov), JSON.stringify(ids.map(i => [r.o[i].topStill, r.o[i].topHov, r.o[i].topCru, r.o[i].botHov, r.o[i].botCru])));
  ok('hovering and cruising are different pictures', ids.every(i => r.o[i].hovVsCru > 150), JSON.stringify(ids.map(i => r.o[i].hovVsCru)));
  // in the tank: both looks get drawn, nothing breaks, and frames stay cheap
  const t = await p.evaluate(async () => { __apply('intermediate', true); __R(); await new Promise(r2 => setTimeout(r2, 4000)); let n = 0, t0 = performance.now(); await new Promise(res => { const f = () => { n++; if (performance.now() - t0 > 3000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); return { fps: n / 3 }; });
  ok('a stocked tank keeps animating without page errors', errs.length === 0 && t.fps > 15, JSON.stringify(t) + errs.join('|').slice(0, 200));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`fintest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
