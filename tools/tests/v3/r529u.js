// English pages: every US unit that units.js adds, looked at for odd ones (a small °C read as a temperature, a doubled unit, a wrong number). node r529u.js <part> <parts>
const [, , PART = 0, PARTS = 1] = process.argv;
const fs = require('fs'); const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  const c = await b.newContext({ viewport: { width: 1000, height: 800 }, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  const pages = fs.readdirSync('/home/user/aquaplanner/en').filter(f => f.endsWith('.html') && f !== 'index.html').sort().filter((f, i) => i % +PARTS === +PART);
  const odd = new Map(); let total = 0;
  const grab = () => p.evaluate(() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) { const s = t.nodeValue; if (!/\((?:[^)]*)(?:°F|\bin|gal|GPH|lb)\)/.test(s)) continue; if (t.parentElement.closest('script,style')) continue; out.push(s.replace(/\s+/g, ' ').trim()); } return out; });
  const check = (where, texts) => { for (const s of texts) { const re = /(-?\d[\d,.]*(?:\s*[–~\-\/×x]\s*\d[\d,.]*)*)\s*(°C|cm|L\/h|L|litres?|liters?|kg)\s*\(([^)]*?)\s*(°F|in|gal|GPH|lb)\)/g; let m; while ((m = re.exec(s))) { total++; const src = m[1].split(/\s*[–~\/×x]\s*|(?<=\d)\s*-\s*(?=\d)/).map(x => parseFloat(x.replace(/,/g, ''))); const dst = m[3].replace(/[+±−]/g, '').split(/\s*[–\/×]\s*/).map(x => parseFloat(x.replace(/,/g, ''))); const ctx = s.slice(Math.max(0, m.index - 46), m.index + m[0].length + 34); const why = [];
        if (src.length !== dst.length) why.push('count differs');
        else src.forEach((v, i) => { const d = dst[i]; let exp, alt = null; if (m[2] === '°C') { exp = v * 1.8 + 32; alt = v * 1.8; } else if (m[2] === 'cm') exp = v / 2.54; else if (m[2] === 'kg') exp = v * 2.2046; else exp = v / 3.785; const tol = Math.max(0.6, Math.abs(exp) * 0.03); if (Math.abs(d - exp) > tol && !(alt !== null && Math.abs(d - alt) <= 0.6)) why.push(`${v}${m[2]} → ${d} (expected ${Math.round(exp * 10) / 10})`); if (m[2] === '°C' && Math.abs(d - exp) <= tol && Math.abs(v) <= 8 && !/-/.test(m[1])) why.push(`small ${v}°C read as a temperature`); if (m[2] === '°C' && alt !== null && Math.abs(d - alt) <= 0.6 && Math.abs(d - exp) > tol && v >= 14) why.push(`${v}°C read as a difference`); });
        if (/\)\s*\(/.test(s.slice(m.index, m.index + m[0].length + 12))) why.push('doubled');
        if (why.length) { const k = why.join(';') + '|' + ctx; if (!odd.has(k)) odd.set(k, where); } } } };
  for (const f of pages) { await p.goto('http://sj.test/en/' + f); await p.waitForTimeout(350); check(f, await grab()); }
  if (+PART === 0) {   // the app itself: main screen, shop tabs, tools, details of a few animals
    await p.goto('http://sj.test/en/'); await p.waitForTimeout(1500);
    for (const pr of ['beginner', 't_beginner', 'n_stream', 'b_amazon']) { await p.evaluate((pr) => { __SJ.applySetupPreset(pr, true); __SJ.recalcAndRenderAll(true); }, pr); await p.waitForTimeout(500); check('app ' + pr, await grab());
      for (const tab of ['tank', 'substrate', 'gear', 'layout', 'fish']) { await p.evaluate((t) => __SJ.openShop('edit', t), tab); await p.waitForTimeout(400); check('shop ' + tab, await grab()); } await p.evaluate(() => document.getElementById('btnShopBack')?.click());
      for (const t of ['recommend', 'weight', 'calc', 'acclimate', 'symptom']) { await p.evaluate((t) => __SJ.openToolsModal(t), t); await p.waitForTimeout(350); check('tool ' + t, await grab()); if (t === 'symptom') { const n = await p.evaluate(() => document.querySelectorAll('[data-tool-sym]').length); for (let i = 0; i < n; i++) { await p.evaluate((i) => document.querySelectorAll('[data-tool-sym]')[i].click(), i); await p.waitForTimeout(120); check('symptom ' + i, await grab()); } } }
      await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'))); }
    const ids = await p.evaluate(() => [...__SJ.SPECIES.map(s => ['fish', s.id]), ...(__SJ.PLANTS || []).map(s => ['plant', s.id])]);
    for (const [k, id] of ids) { await p.evaluate(([k, id]) => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.openDetailModal(k, id); }, [k, id]); await p.waitForTimeout(40); check('detail ' + id, await grab()); }
    await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.openCarePanel?.(null); }); await p.waitForTimeout(500); check('care', await grab());
  }
  for (const [k, where] of odd) { const [why, ctx] = k.split('|'); console.log(`ODD [${where}] ${why}\n     …${ctx}…`); }
  console.log('r529u part', PART, 'pages', pages.length, 'conversions', total, 'odd', odd.size, errs.length ? 'errors ' + errs[0] : '');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
