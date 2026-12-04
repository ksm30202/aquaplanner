// Contrast audit: text colour vs. effective background for every visible text element.
const { chromium } = require('playwright');
const path = require('path');
const ROOT = 'file://' + path.resolve(__dirname, '..', '..') + '/';
const theme = process.argv[2] || 'light';
const AUDIT = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const gradColor = (img) => { const m = (img.match(/rgba?\([^)]+\)/g) || []).map(parse).filter(c => c && c.a > 0.5); return m.length ? m[m.length - 1] : null; };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      let c = parse(cs.backgroundColor);
      if ((!c || c.a === 0) && cs.backgroundImage && cs.backgroundImage !== 'none' && e.tagName !== 'BODY') { const g = gradColor(cs.backgroundImage); if (g) c = g; }
      if (e.tagName === 'CANVAS') return null;           // text drawn over the tank picture: skip
      if (c && c.a > 0) { layers.push(c); if (c.a >= 0.999) break; }
    }
    let base = parse(getComputedStyle(document.body).backgroundColor) || { r: 0, g: 0, b: 0, a: 1 };
    if (base.a === 0) { const g = gradColor(getComputedStyle(document.body).backgroundImage) || gradColor(getComputedStyle(document.documentElement).backgroundImage) || parse(getComputedStyle(document.documentElement).backgroundColor); base = (g && g.a > 0) ? { ...g } : (document.documentElement.getAttribute('data-theme') === 'light' ? { r: 238, g: 243, b: 248 } : { r: 4, g: 9, b: 20 }); base.a = 1; }
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };
  const out = [];
  const seen = new Set();
  document.querySelectorAll('body *').forEach(el => {
    if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
    const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    if (!txt || !/[\p{L}\p{N}]/u.test(txt)) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.3) return;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    // over the tank canvas?  (start card etc. have their own background, so only skip if no own layer)
    const fg = parse(cs.color); const bg = bgOf(el); if (!fg || !bg) return;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
    const fgc = over({ ...fg, a: fg.a * op }, bg);
    const cr = ratio(fgc, bg);
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
    const need = (size >= 18.5 || (size >= 14 && bold)) ? 3 : 4.5;
    if (cr < need) {
      const key = (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + [...el.classList].join('.')) + '|' + cs.color + '|' + txt.slice(0, 18);
      if (seen.has(key)) return; seen.add(key);
      out.push({ cr: +cr.toFixed(2), need, sel: el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''), color: cs.color, bg: `rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`, txt: txt.slice(0, 40) });
    }
  });
  return out.sort((a, b) => a.cr - b.cr);
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 } });
  await ctx.addInitScript((t) => { try { localStorage.setItem('aq_theme', t); } catch (e) {} }, theme);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const report = async (tag) => { await p.waitForTimeout(400); const r = await p.evaluate(AUDIT); console.log(`\n## ${tag}: ${r.length} issues`); r.slice(0, 40).forEach(x => console.log(`${x.cr}/${x.need}  ${x.sel}  ${x.color} on ${x.bg}  "${x.txt}"`)); };
  await p.goto(ROOT + 'index.html?lang=ko'); await p.waitForTimeout(1200);
  await report('start card');
  await p.locator('[data-start="fish"]').click(); await report('preset modal');
  await p.locator('button:visible').filter({ hasText: /적용/ }).first().click(); await p.waitForTimeout(700);
  await report('home (populated)');
  await p.locator('#btnOpenLayoutShop').click();
  for (const t of ['tank', 'substrate', 'gear', 'layout']) { await p.locator(`#shopTabs [data-shop-tab="${t}"]`).click(); await report('shop ' + t); }
  await p.locator('#tabContent .catalog-item .item-info').first().click(); await report('detail modal'); await p.keyboard.press('Escape');
  await p.locator('#btnShopBack').click(); await p.locator('#btnOpenFishShop').click(); await report('fish shop');
  await p.locator('#btnShopBack').click(); await p.locator('#btnTankInfo').click(); await report('tank info modal'); await p.keyboard.press('Escape');
  await p.locator('#btnAutoSave').click(); await report('autosave modal'); await p.keyboard.press('Escape');
  for (const f of ['guide.html', 'articles.html', 'article-cycle.html', 'devlog.html', 'about.html', 'privacy.html', 'en/guide.html', 'ja/article-turtle.html', '404.html', 'article-native.html', 'en/article-native.html', 'ja/article-native.html']) {
    await p.goto(ROOT + f); await report(f);
  }
  console.log('\nerrors', errs);
  await b.close();
})();
