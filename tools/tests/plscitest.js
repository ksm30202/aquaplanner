// r236: plant cards show a GBIF-checked scientific name; search finds plants by it; shrimp pages carry their references
const { chromium } = require('playwright'); const path = require('path');
const R = process.argv[3] || '/home/user/aquaplanner';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch();
  for (const [lang, d] of [['ko', ''], ['en', 'en/'], ['ja', 'ja/']]) {
    for (const w of [360, 1280]) {
      const c = await b.newContext({ viewport: { width: w, height: 800 } }); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(`file://${R}/${d}guide.html`); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const pl = [...document.querySelectorAll('article.card[data-cat="plant"]')];
        return { n: pl.length, sci: pl.filter(a => { const s = a.querySelector('.sci'); return s && s.querySelector('i') && /^https:\/\/www\.gbif\.org\/species\/\d+$/.test(s.querySelector('a')?.href || ''); }).length,
          wide: document.documentElement.scrollWidth > innerWidth + 1, jf: document.querySelector('#pl_javafern .sci')?.textContent || '', fishSci: document.querySelectorAll('article.card:not([data-cat="plant"]) .sci').length,
          over: pl.filter(a => { const s = a.querySelector('.sci'); return s && s.getBoundingClientRect().right > a.getBoundingClientRect().right + 1; }).length }; });
      ok(r.n === 81 && r.sci === 81, `${lang} ${w}: all 81 plant cards have a scientific name and a GBIF link (${r.sci}/${r.n})`);
      ok(/Microsorum pteropus/.test(r.jf) && /Leptochilus pteropus/.test(r.jf), `${lang} ${w}: a renamed plant shows its current name too: ${r.jf}`);
      ok(r.fishSci === 0 && !r.wide && r.over === 0, `${lang} ${w}: only plant cards, nothing runs off the side ${JSON.stringify([r.fishSci, r.wide, r.over])}`);
      if (w === 360) {
        await p.fill('#gSearch', 'leptochilus'); await p.waitForTimeout(300);
        await p.fill('#gSearch', 'microsorum'); await p.waitForTimeout(300);
        const vis = await p.evaluate(() => [...document.querySelectorAll('article.card')].filter(a => a.offsetParent !== null).map(a => a.id));
        ok(vis.length >= 4 && vis.every(id => id.startsWith('pl_javafern')), `${lang}: searching the scientific name finds the Java ferns ${JSON.stringify(vis)}`);
        await p.fill('#gSearch', 'anubias barteri'); await p.waitForTimeout(300);
        const v2 = await p.evaluate(() => [...document.querySelectorAll('article.card')].filter(a => a.offsetParent !== null).map(a => a.id));
        ok(v2.includes('pl_anubias') && v2.includes('pl_anubias_barteri'), `${lang}: "anubias barteri" finds the Anubias ${JSON.stringify(v2)}`);
      }
      ok(errs.length === 0, `${lang} ${w}: no page errors ${errs.join('|')}`); await c.close();
    }
    for (const [f, n, slb] of [['fish-cherry-shrimp.html', 'Neocaridina davidi', false], ['fish-amano-shrimp.html', 'Caridina multidentata', true]]) {
      const c = await b.newContext({ viewport: { width: 360, height: 800 } }); await c.route(u => !u.href.startsWith('file:'), r => r.abort()); const p = await c.newPage();
      await p.goto(`file://${R}/${d}${f}`); await p.waitForTimeout(200);
      const r = await p.evaluate(() => [...document.querySelectorAll('#refs ~ ul.refs a')].map(a => a.href + ' ' + a.textContent));
      ok(r.some(x => x.includes('gbif.org/species/') && x.includes(n)) && (!slb || r.some(x => x.includes('sealifebase.se/summary/Caridina-multidentata'))), `${lang} ${f}: references ${JSON.stringify(r)}`);
      await c.close();
    }
  }
  await b.close(); console.log(`plscitest pass=${pass} fail=${fail}`);
})();
