// r231: terms of use pages (ko/en/ja), linked from every page's menu and footer and from the app footer
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = process.argv[2], R = '/home/user/aquaplanner';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const LG = { ko: ['', '이용약관', '개인정보처리방침'], en: ['en/', 'Terms of Use', 'Privacy Policy'], ja: ['ja/', '利用規約', 'プライバシーポリシー'] };
(async () => {
  // every static page: a terms link right after each privacy link (menu + footer), none inside the article text
  const files = [...fs.readdirSync(R).filter(f => f.endsWith('.html')).map(f => f), ...['en', 'ja'].flatMap(d => fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.html')).map(f => d + '/' + f))]
    .filter(f => !/(^|\/)index\.html$/.test(f) && !/google.*\.html$/.test(f) && f !== '404.html');
  let bad = [];
  for (const f of files) { const s = fs.readFileSync(path.join(R, f), 'utf8'); const lg = f.startsWith('en/') ? 'en' : f.startsWith('ja/') ? 'ja' : 'ko';
    const pv = (s.match(/<a href="privacy\.html"( class="on")?>[^<]*<\/a>/g) || []).length, tl = (s.match(/<a href="privacy\.html"( class="on")?>[^<]*<\/a><a href="terms\.html"( class="on")?>([^<]*)<\/a>/g) || []);
    const main = s.includes('<main>') ? s.slice(s.indexOf('<main>'), s.indexOf('</main>')) : '';
    if (pv < 2 || tl.length !== 2 || !tl.every(x => x.includes('>' + LG[lg][1] + '<')) || /href="terms\.html"/.test(main)) bad.push(f + ` pv=${pv} tl=${tl.length}`); }
  ok(bad.length === 0, 'menu and footer links on all ' + files.length + ' pages: ' + bad.slice(0, 5).join(', '));
  const sm = fs.readFileSync(path.join(R, 'sitemap.xml'), 'utf8');
  for (const lg of Object.keys(LG)) ok(sm.includes(`<loc>https://sujoda.kr/${LG[lg][0]}terms.html</loc>`), 'sitemap lists ' + lg);
  const b = await chromium.launch();
  for (const [lg, [dir, title, priv]] of Object.entries(LG)) {
    const c = await b.newContext({ viewport: { width: 390, height: 800 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await c.addInitScript((lg) => { localStorage.setItem('aq_lang', lg); }, lg);
    await p.goto('file://' + path.join(R, dir, 'terms.html')); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ h1: document.querySelector('main h1')?.textContent, lang: document.documentElement.lang, h2: document.querySelectorAll('main h2').length,
      canon: document.querySelector('link[rel=canonical]')?.href, alts: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map(l => l.href),
      sw: [...document.querySelectorAll('.langsw a[hreflang]')].map(a => a.getAttribute('href')), on: [...document.querySelectorAll('a.on')].map(a => a.getAttribute('href')),
      mail: !!document.querySelector('main a[href^="mailto:"]'), priv: !!document.querySelector('main a[href="privacy.html"]'), wide: document.documentElement.scrollWidth <= innerWidth + 1 }));
    ok(r.h1 === title && r.lang.startsWith(lg) && r.h2 === 9, lg + ' heading, language and 9 sections (governing law added in r260) ' + JSON.stringify([r.h1, r.lang, r.h2]));
    ok(r.canon === `https://sujoda.kr/${dir}terms.html` && r.alts.length === 4 && r.alts.every(u => /\/terms\.html$/.test(u)), lg + ' canonical and alternates');
    ok(r.sw.length === 3 && r.sw.every(h => h.endsWith('terms.html') && fs.existsSync(path.resolve(path.join(R, dir), h.split('?')[0]))), lg + ' language switch points to existing terms pages ' + r.sw);
    ok(r.on.includes('terms.html') && !r.on.includes('privacy.html'), lg + ' menu marks terms as current ' + r.on);
    ok(r.mail && r.priv, lg + ' contact mail and privacy link in the text');
    ok(r.wide, lg + ' no sideways scroll at phone width');
    ok(errs.length === 0, lg + ' no page errors ' + errs);
    await c.close();
  }
  // the app footer
  for (const [lg, [dir, title]] of Object.entries(LG)) {
    const c = await b.newContext(); const p = await c.newPage(); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lg); await p.waitForTimeout(1200);
    const a = await p.evaluate(() => { const a = document.getElementById('lnkTerms'); return a && { t: a.textContent, h: a.getAttribute('href') }; });
    ok(a && a.t === title && a.h === dir + 'terms.html', lg + ' app footer link ' + JSON.stringify(a));
    await c.close();
  }
  console.log(`termstest: ${pass} passed, ${fail} failed`); await b.close(); })();
