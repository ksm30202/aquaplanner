const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const out = [];
    const run = (label) => { for (const tk of ['tank30', 'tank60', 'tank120']) { __S.tankPresetId = tk; __S.stockCounts = { tr_zebra_danio: 6 }; __R(); const c = __S.computed; out.push([label, tk, Math.round(c.netL * 10) / 10, c.grossL && Math.round(c.grossL), Math.round(c.stockingPct), Math.round(c.stockingPctAdult), Object.keys(c).filter(k => /filter|cap|bio/i.test(k)).map(k => k + '=' + (typeof c[k] === 'number' ? Math.round(c[k] * 10) / 10 : typeof c[k])).join(',')]); } };
    document.querySelector('[data-start="close"]')?.click(); run('initial'); __apply('starter'); __R(); run('starter'); return out; });
  for (const x of r) console.log(x.join(' | ')); await b.close(); })();
