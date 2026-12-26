process.env.SJ_HOME = 'simple';
// photo → layout with a picture drawn here (not a real photo). node r522p.js <lang> <w> <h> [kind]
const [, , LANG = 'ko', W = 390, H = 780, KIND = 'tank'] = process.argv;
const fs = require('fs'); const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 700)); } else console.log('  ok', nm, String(x).slice(0, 200)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 220)); });
  const wt = m => p.waitForTimeout(m);
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  // the picture: a planted tank drawn with plain shapes (or other kinds, to see what odd files do)
  const file = `../t451/syn_${KIND}.${KIND === 'text' ? 'txt' : KIND === 'jpg' ? 'jpg' : 'png'}`;
  if (KIND === 'text') fs.writeFileSync(file, 'this is not a picture');
  else {
    const data = await p.evaluate((KIND) => { const big = KIND === 'huge'; const cv = document.createElement('canvas'); cv.width = big ? 6000 : KIND === 'tiny' ? 24 : KIND === 'tall' ? 600 : 1200; cv.height = big ? 4000 : KIND === 'tiny' ? 16 : KIND === 'tall' ? 1600 : 800; const g = cv.getContext('2d'), w = cv.width, h = cv.height;
      g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, h);                       // wall
      if (KIND === 'blank') return cv.toDataURL('image/png');
      const x0 = w * 0.08, y0 = h * 0.12, tw = w * 0.84, th = h * 0.74;
      const sky = g.createLinearGradient(0, y0, 0, y0 + th); sky.addColorStop(0, '#bfe6f2'); sky.addColorStop(1, '#3f7f93'); g.fillStyle = sky; g.fillRect(x0, y0, tw, th);
      g.fillStyle = '#2b2a28'; g.fillRect(x0, y0 + th * 0.86, tw, th * 0.14);     // dark sand
      g.fillStyle = '#6b6e72'; for (const [cx, cy, r] of [[0.3, 0.8, 0.09], [0.42, 0.84, 0.06], [0.7, 0.82, 0.08]]) { g.beginPath(); g.ellipse(x0 + tw * cx, y0 + th * cy, tw * r, th * r * 0.9, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#5a3a22'; g.lineWidth = w * 0.02; g.beginPath(); g.moveTo(x0 + tw * 0.5, y0 + th * 0.86); g.lineTo(x0 + tw * 0.62, y0 + th * 0.45); g.lineTo(x0 + tw * 0.78, y0 + th * 0.35); g.stroke();
      for (let i = 0; i < 46; i++) { const px = x0 + tw * (0.04 + 0.92 * ((i * 37) % 100) / 100), ph = th * (0.15 + 0.5 * ((i * 53) % 100) / 100); g.strokeStyle = i % 5 === 0 ? '#b0352d' : (i % 2 ? '#2f8f3a' : '#57b548'); g.lineWidth = w * 0.006; g.beginPath(); g.moveTo(px, y0 + th * 0.86); g.quadraticCurveTo(px + w * 0.01, y0 + th * 0.86 - ph / 2, px - w * 0.008, y0 + th * 0.86 - ph); g.stroke(); }
      g.strokeStyle = '#111'; g.lineWidth = w * 0.006; g.strokeRect(x0, y0, tw, th);
      return cv.toDataURL(KIND === 'jpg' ? 'image/jpeg' : 'image/png', 0.9); }, KIND);
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  }
  console.log('   picture', file, fs.statSync(file).size, 'bytes');
  await p.evaluate(() => { __SJ.applySetupPreset('starter', true); __SJ.ownTank?.(); }); await wt(400);
  const before = await p.evaluate(() => ({ pl: __SJ.state.plantItems.length, hd: __SJ.state.hardscapeItems.length }));
  // the way in a visitor has
  await p.click('[data-view="more"]'); await wt(300); await p.click('[data-view="prep"]'); await wt(300);
  const reach = await p.evaluate(() => { const e = document.querySelector('#simpleCard [data-go="btnHomePhoto"]'); if (!e || !e.getClientRects().length) return false; e.click(); return true; }); await wt(600);
  ok('photo is reachable from More → Shopping & calculators', reach);
  const look = (sel) => p.evaluate((sel) => { const m = document.querySelector(sel); if (!m || !(m.classList.contains('open') || m.getClientRects().length)) return null; const box = m.querySelector('.modal') || m.firstElementChild || m; const br = box.getBoundingClientRect(); const out = []; for (const e of m.querySelectorAll('button, label, b, small, span, p, li, input, select, canvas, img')) { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; if (r.right > Math.min(innerWidth, br.right) + 2 || r.left < Math.max(0, br.left) - 2) out.push((e.innerText || e.tagName).trim().slice(0, 22)); } return { text: m.innerText.replace(/\n+/g, ' ¦ ').slice(0, 330), acts: [...m.querySelectorAll('[data-photo-act], [data-pg-act]')].filter(e => e.getClientRects().length).map(e => (e.dataset.photoAct || 'pg:' + e.dataset.pgAct) + ':' + e.textContent.trim().slice(0, 16)), out: [...new Set(out)].slice(0, 5), hs: document.documentElement.scrollWidth > innerWidth + 1, junk: (m.innerText.match(/NaN|undefined|Infinity|\[object/g) || []).join(',') }; }, sel);
  const g = await look('#photoGuideModal'); console.log('   guide:', JSON.stringify(g).slice(0, 600));
  ok('the guide sheet fits', g && !g.out.length && !g.hs && !g.junk, JSON.stringify(g && g.out));
  const [chooser] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), p.evaluate(() => document.querySelector('#photoGuideModal [data-pg-act="pick"]')?.click())]);
  ok('"choose a photo" opens the file picker', !!chooser);
  if (chooser) await chooser.setFiles(file); else await p.setInputFiles('#inpPhoto', file);
  await wt(2500);
  let m = await look('#photoModal'); console.log('   after picking:', JSON.stringify(m).slice(0, 900));
  const toast = () => p.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 140) : ''; });
  if (KIND === 'text' || KIND === 'tiny' || KIND === 'blank') {
    const t = await toast(); console.log('   toast:', t);
    ok(`an unusable file (${KIND}) is answered with words, not silence`, !!t || !!m, t);
    console.log('r522p', LANG, W, H, KIND, bad, 'bad'); await b.close(); return;
  }
  ok('the photo sheet opens and fits', m && !m.out.length && !m.hs && !m.junk, JSON.stringify(m && m.out));
  await p.screenshot({ path: `../t451/ph_${LANG}_${W}_${KIND}_1.png` });
  // press through: every step until the sheet closes, logging what each offers
  const order = ['analyze', 'use', 'pa-add', 'pa-replace'];
  for (let step = 0; step < 6; step++) {
    m = await look('#photoModal'); if (!m) break;
    const acts = m.acts.map(a => a.split(':')[0]); const next = order.find(a => acts.includes(a)); if (!next) { console.log('   no known next step among', m.acts.join(' | ')); break; }
    await p.evaluate((a) => { const e = [...document.querySelectorAll('#photoModal [data-photo-act="' + a + '"]')].filter(x => x.getClientRects().length).pop(); e.scrollIntoView({ block: 'center' }); e.click(); }, next);
    await wt(next === 'analyze' ? 6000 : 1500);
    const mm = await look('#photoModal');
    console.log(`   pressed ${next} → ${mm ? JSON.stringify({ text: mm.text.slice(0, 260), acts: mm.acts, out: mm.out, junk: mm.junk }) : 'sheet closed'} | toast: ${await toast()}`);
    if (mm && (mm.out.length || mm.junk || mm.hs)) { bad++; console.log('BAD sheet after', next, JSON.stringify(mm.out), mm.junk); }
    await p.screenshot({ path: `../t451/ph_${LANG}_${W}_${KIND}_${step + 2}.png` });
    if (next === 'pa-add' || next === 'pa-replace') break;
  }
  await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(x => x.classList.remove('open'))); await wt(500);
  const after = await p.evaluate(() => { const s = __SJ.state, bar = document.getElementById('photoBar'); const off = [...s.plantItems, ...s.hardscapeItems].filter(i => !(i.nx >= 0 && i.nx <= 1)).length; return { pl: s.plantItems.length, hd: s.hardscapeItems.length, off, bar: bar && bar.getClientRects().length ? bar.innerText.replace(/\n+/g, ' ¦ ').slice(0, 160) : '', barActs: bar ? [...bar.querySelectorAll('[data-photo-act]')].filter(e => e.getClientRects().length).map(e => e.dataset.photoAct).join(',') : '', inShop: document.body.classList.contains('in-shop'), hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
  console.log('   before', JSON.stringify(before), 'after', JSON.stringify(after));
  ok('the tank holds a layout, nothing outside it, page not wider than the screen', after.off === 0 && !after.hs, JSON.stringify(after));
  await p.screenshot({ path: `../t451/ph_${LANG}_${W}_${KIND}_end.png` });
  // the bar that stays: each button answers
  for (const a of after.barActs.split(',').filter(Boolean)) {
    if (a === 'remove' || a === 'again') continue;
    await p.evaluate((a) => document.querySelector('#photoBar [data-photo-act="' + a + '"]')?.click(), a); await wt(700);
    const s = await p.evaluate(() => ({ modal: [...document.querySelectorAll('.modal-backdrop.open')].map(x => x.id).join(','), bar: document.getElementById('photoBar').innerText.replace(/\n+/g, ' ¦ ').slice(0, 90) }));
    console.log(`   bar ${a} →`, JSON.stringify(s), '|', await toast());
    await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(x => x.classList.remove('open')));
  }
  // the proposal after analysing: where it is, whether it fits, and what applying does
  { const pa = await p.evaluate(() => { const b = [...document.querySelectorAll('[data-photo-act="pa-add"], [data-photo-act="pa-replace"]')].filter(e => e.getClientRects().length); const host = b[0]?.closest('.modal-backdrop, #photoBar, #photoPropose, section, div[id]'); const r = b[0]?.getBoundingClientRect(); const box = host?.getBoundingClientRect(); const out = []; if (host) for (const e of host.querySelectorAll('button, label, b, small, span, canvas, input')) { const q = e.getBoundingClientRect(); if (q.width > 3 && (q.right > innerWidth + 2 || q.left < -2)) out.push((e.innerText || e.tagName).slice(0, 20)); } return { n: b.length, host: host?.id || host?.className, y: r ? Math.round(r.top) : null, vh: innerHeight, text: host ? host.innerText.replace(/\n+/g, ' ¦ ').slice(0, 420) : '', out: [...new Set(out)].slice(0, 5), checks: host ? host.querySelectorAll('input[type="checkbox"]').length : 0, junk: host ? (host.innerText.match(/NaN|undefined|Infinity/g) || []).join(',') : '' }; });
    console.log('   proposal:', JSON.stringify(pa).slice(0, 900));
    ok('after analysing, an apply button is offered and fits', pa.n > 0 && !pa.out.length && !pa.junk, JSON.stringify(pa.out));
    await p.screenshot({ path: `../t451/ph_${LANG}_${W}_${KIND}_pa.png` });
    const act = process.env.PA || 'pa-replace';
    await p.evaluate((a) => { const e = [...document.querySelectorAll('[data-photo-act="' + a + '"]')].filter(x => x.getClientRects().length)[0]; e?.scrollIntoView({ block: 'center' }); e?.click(); }, act); await wt(1200);
    const conf = await p.evaluate(() => document.getElementById('replaceConfirm')?.innerText.replace(/\n+/g, ' ¦ ').slice(0, 160) || ''); if (conf) { console.log('   asks:', conf); await p.evaluate(() => { const bs = [...document.querySelectorAll('#replaceConfirm button')]; bs[bs.length - 1].click(); }); await wt(1200); }
    const ap = await p.evaluate(() => { const s = __SJ.state; return { pl: s.plantItems.length, hd: s.hardscapeItems.length, off: [...s.plantItems, ...s.hardscapeItems].filter(i => !(i.nx >= 0 && i.nx <= 1)).length, sub: s.substrateId, fish: Object.values(s.stockCounts).reduce((a, n) => a + n, 0), ids: [...new Set([...s.plantItems, ...s.hardscapeItems].map(i => i.id))].join(',').slice(0, 200) }; });
    console.log(`   applied (${act}):`, JSON.stringify(ap), '|', await toast());
    ok('applying puts plants and hardscape in the tank, all inside it', ap.off === 0 && (act === 'pa-replace' ? (ap.pl + ap.hd > 0 && ap.pl + ap.hd < 60) : ap.pl + ap.hd > before.pl + before.hd), JSON.stringify(ap));
    await p.screenshot({ path: `../t451/ph_${LANG}_${W}_${KIND}_applied.png` });
    const un = await p.evaluate(() => { document.getElementById('btnUndo')?.click(); const s = __SJ.state; return { pl: s.plantItems.length, hd: s.hardscapeItems.length }; });
    ok('undo brings the earlier layout back', un.pl === before.pl && un.hd === before.hd, JSON.stringify(un));
  }
  if (/remove/.test(after.barActs)) { await p.evaluate(() => document.querySelector('#photoBar [data-photo-act="remove"]')?.click()); await wt(700); const gone = await p.evaluate(() => !document.getElementById('photoBar').getClientRects().length); ok('removing the photo takes its bar away', gone, await toast()); }
  await p.reload(); await wt(1500);
  const re = await p.evaluate(() => ({ pl: __SJ.state.plantItems.length, hd: __SJ.state.hardscapeItems.length }));
  console.log('   after reload', JSON.stringify(re));
  console.log('r522p', LANG, W, H, KIND, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
