process.env.SJ_HOME = 'simple';
// text that is hard to read: contrast of every visible text against the colour behind it, light and dark theme, main screens and sheets. node r527k.js <theme light|dark> <lang> <w>
const [, , THEME = 'dark', LANG = 'ko', W = 390] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', colorScheme: THEME });
  await attach(c); await c.addInitScript((t) => { try { localStorage.setItem('aq_theme', t); } catch (_) {} }, THEME);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
  console.log('theme on page:', await p.evaluate(() => document.documentElement.dataset.theme || document.body.dataset.theme || document.documentElement.className + '|' + document.body.className.slice(0, 60)), '| page bg', await p.evaluate(() => getComputedStyle(document.body).backgroundColor));
  const scan = async (root) => { const shot = (await p.screenshot()).toString('base64'); return p.evaluate(async ([root, shot]) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + shot; await img.decode(); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const kx = img.width / innerWidth;
    const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const a = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { r: a[0], g: a[1], b: a[2], a: a[3] === undefined ? 1 : a[3] }; };
    const lum = (c) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const host = root ? document.querySelector(root) : document.body; if (!host) return { n: 0, low: [] };
    const low = []; let n = 0;
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      const s = t.nodeValue.trim(); if (s.length < 2) continue; const el = t.parentElement; if (!el || el.closest('svg, script, style, [aria-hidden="true"], canvas')) continue;
      const rg = document.createRange(); rg.selectNodeContents(t); const r = rg.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue;
      if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden') continue;
      if (!root && el.closest('.modal-backdrop')) continue;
      const mid = document.elementFromPoint(r.left + Math.min(r.width / 2, 8), r.top + r.height / 2); if (!mid || !(el === mid || el.contains(mid) || mid.contains(el))) continue;   // covered by something else
      const d = g.getImageData(Math.round(r.left * kx), Math.round(r.top * kx), Math.max(1, Math.round(r.width * kx)), Math.max(1, Math.round(r.height * kx))).data;
      const hist = new Map(); for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3); hist.set(k, (hist.get(k) || 0) + 1); }
      let bk = 0, bn = 0; for (const [k, v] of hist) if (v > bn) { bn = v; bk = k; }
      const bg = { r: ((bk >> 10) & 31) * 8 + 4, g: ((bk >> 5) & 31) * 8 + 4, b: (bk & 31) * 8 + 4 };
      // the text colour as drawn: the pixel in the box farthest from the background
      let far = 0, fg = bg; for (let i = 0; i < d.length; i += 4) { const dd = Math.abs(d[i] - bg.r) + Math.abs(d[i + 1] - bg.g) + Math.abs(d[i + 2] - bg.b); if (dd > far) { far = dd; fg = { r: d[i], g: d[i + 1], b: d[i + 2] }; } }
      const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      n++; const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 600; const need = (size >= 18.5 || (size >= 14 && bold)) ? 2.6 : 3.4;
      const dis = el.closest('[disabled], .disabled, [aria-disabled="true"]');
      if (ratio < need && !dis) low.push({ t: s.slice(0, 26), ratio: Math.round(ratio * 10) / 10, fg: [fg.r, fg.g, fg.b].join(','), bg: [bg.r, bg.g, bg.b].join(','), cls: (el.className || el.tagName).toString().slice(0, 30), size });
    }
    return { n, low };
  }, [root, shot]); };
  let bad = 0; const seen = new Set();
  const report = (name, r) => { const fresh = r.low.filter(x => { const k = x.cls + x.fg + x.bg; if (seen.has(k)) return false; seen.add(k); return true; }); console.log(`${name}: ${r.n} texts, ${r.low.length} low${fresh.length ? '' : ''}`); for (const x of fresh.slice(0, 6)) { bad++; console.log(`   LOW ${x.ratio}:1 "${x.t}" ${x.fg} on ${x.bg} .${x.cls} ${x.size}px`); } };
  const close = () => p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
  report('welcome', await scan());
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.goHome?.(); }); await p.waitForTimeout(500);
  report('my tank', await scan());
  for (const v of ['sim', 'more', 'prep', 'find', 'save']) { await p.evaluate((v) => { const e = document.querySelector('#simpleCard [data-view="' + v + '"]'); if (e && e.getClientRects().length) e.click(); else { document.querySelector('#simpleCard [data-view="more"]')?.click(); document.querySelector('#simpleCard [data-view="' + v + '"]')?.click(); } }, v); await p.waitForTimeout(400); report('view ' + v, await scan()); await p.evaluate(() => document.querySelector('#simpleCard [data-sh="home"]')?.click()); await p.waitForTimeout(200); }
  for (const tab of ['tank', 'substrate', 'gear', 'layout', 'fish']) { await p.evaluate((tab) => __SJ.openShop('edit', tab), tab); await p.waitForTimeout(500); report('shop ' + tab, await scan()); }
  await p.evaluate(() => document.getElementById('btnShopBack')?.click()); await p.waitForTimeout(300);
  for (const [name, fn] of [['detail fish', () => __SJ.openDetailModal('fish', 'tr_neon')], ['detail plant', () => __SJ.openDetailModal('plant', 'pl_anubias')], ['tools recommend', () => __SJ.openToolsModal('recommend')], ['tools weight', () => __SJ.openToolsModal('weight')], ['tools calc', () => __SJ.openToolsModal('calc')], ['tools acclimate', () => __SJ.openToolsModal('acclimate')], ['tools symptom', () => __SJ.openToolsModal('symptom')], ['list', () => document.querySelector('[data-list-open]').click()], ['slots', () => document.getElementById('btnHomeSlots').click()], ['share', () => document.getElementById('btnHomeShare').click()], ['find', () => document.getElementById('btnHomeFind').click()], ['presets', () => document.querySelector('#simpleCard [data-sh="lv1"], [data-go="btnHomePresets"]')?.click()]]) {
    await close(); await p.evaluate(fn); await p.waitForTimeout(name === 'find' ? 1200 : 500);
    report(name, await scan('.modal-backdrop.open'));
    if (name === 'find') for (const t of ['log', 'guide', 'prep']) { await p.evaluate((t) => document.querySelector('[data-find-tab="' + t + '"]')?.click(), t); await p.waitForTimeout(300); report('find ' + t, await scan('.modal-backdrop.open')); }
  }
  await close();
  if (errs.length) console.log('page errors', [...new Set(errs)].slice(0, 3).join(' | '));
  console.log('r527k', THEME, LANG, W, bad, 'kinds of low-contrast text');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
