// screenshots for the owner's blog post
const { chromium } = require('playwright'); const S = process.argv[2], R = process.argv[3]; const O = S + '/blog';
require('fs').mkdirSync(O, { recursive: true });
(async () => { const b = await chromium.launch();
  const app = async (w, h, name, fn, opts = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await c.addInitScript((o) => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', o.theme || 'dark'); if (o.tools) localStorage.setItem('aq_tools_open', '1'); }, opts);
    const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1800);
    if (fn) await fn(p); await p.waitForTimeout(opts.wait || 2500); await p.screenshot({ path: `${O}/${name}.png`, fullPage: !!opts.full }); await c.close(); console.log('ok', name); };
  await app(1280, 820, '01_pc_first', null); await app(1280, 820, '01b_pc_first_light', null, { theme: 'light' }); await app(390, 844, '02b_mobile_first_light', null, { theme: 'light' });
  await app(390, 844, '02_mobile_first', null);
  await app(1280, 820, '03_pc_planted', async p => { await p.evaluate(() => { __apply('intermediate', true); __R(); }); });
  await app(1280, 820, '04_pc_native', async p => { await p.evaluate(() => { __apply('advanced', true); __R(); }); });
  await app(390, 844, '05_mobile_shop', async p => { await p.evaluate(() => { __apply('beginner', true); __R(); document.getElementById('btnOpenFishShop').click(); }); });
  await app(1280, 1500, '06_pc_report', async p => { await p.evaluate(() => { __apply('beginner', true); __R(); }); }, { full: true, tools: true });
  const page = async (w, h, name, file, fn) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); const p = await c.newPage(); await p.goto('file://' + R + '/' + file); await p.waitForTimeout(900); if (fn) await fn(p); await p.waitForTimeout(600); await p.screenshot({ path: `${O}/${name}.png` }); await c.close(); console.log('ok', name); };
  await page(1280, 900, '07_guide_native', 'guide.html', async p => { await p.evaluate(() => { document.querySelector('[data-cat="native"]').click(); }); await p.waitForTimeout(300); await p.evaluate(() => window.scrollTo(0, 330)); });
  await page(390, 844, '08_disease', 'article-disease.html', async p => { await p.evaluate(() => { const f = document.querySelector('figure.sym'); f.scrollIntoView({ block: 'center' }); }); });
  await b.close(); })();
