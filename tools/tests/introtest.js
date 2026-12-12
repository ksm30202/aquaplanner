// the home page carries readable text without scripts (homeIntro), the static species count matches the app,
// and the change log stays out of search and ads (noindex, no ad client, not in the sitemap)
const fs = require('fs'); const { chromium } = require('playwright');
const [R, S] = process.argv.slice(2); const Rs = []; const ok = (n, c, d = '') => Rs.push((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + d));
(async () => {
  const strip = (h) => h.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  for (const [lang, f, re] of [['ko', 'index.html', /[가-힣]/g], ['en', 'en/index.html', /[A-Za-z]/g], ['ja', 'ja/index.html', /[぀-ヿ一-鿿]/g]]) {
    const s = fs.readFileSync(R + '/' + f, 'utf8'); const i = s.indexOf('<section id="homeIntro"'); const j = s.indexOf('</section>', i);
    const t = strip(s.slice(i, j)); const n = (t.match(re) || []).length;
    ok(`${lang}: home page has its plain-text introduction in its own language (${n} letters)`, i > 0 && n > (lang === 'en' ? 2500 : 900), String(n));
    ok(`${lang}: folded part of the introduction is in the page source, not loaded later`, /<details class="intro-more"><summary>[^<]+<\/summary>[\s\S]{1500,}<\/details>\n      <\/section>/.test(s), '');
    ok(`${lang}: no unfilled {N} left in the page text`, !/\{N\}/.test(strip(s).replace(/brandSub|kpiStock/g, '')), '');
    const links = [...s.slice(i, j).matchAll(/href="([^"]+)"/g)].map(m => m[1]); const base = lang === 'ko' ? '' : '';
    ok(`${lang}: every link in the introduction points at a page that exists (${links.length})`, links.length >= 8 && links.every(h => fs.existsSync(R + '/' + base + h)), links.filter(h => !fs.existsSync(R + '/' + h)).join());
  }
  const b = await chromium.launch(); const c = await b.newContext(); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ n: SPECIES.length, vis: !!document.getElementById('homeIntro').offsetParent }));
  const s = fs.readFileSync(R + '/index.html', 'utf8');
  ok(`static species count (${(s.match(/· (\d+)종 생물 ·/) || [])[1]}) matches the app (${r.n})`, s.includes(`· ${r.n}종 생물 ·`) && s.includes(`생물 수용률 (${r.n}종 도감)`) && new RegExp(`생물 ${r.n}종`).test(s));
  ok('the introduction shows on the home view', r.vis);
  const fo = await p.evaluate(() => { const d = document.querySelector('#homeIntro > details.intro-more'), h = () => Math.round(document.getElementById('homeIntro').getBoundingClientRect().height); const r = { has: !!d, closed: d && !d.open, inner: d ? d.textContent.replace(/\s+/g, '').length : 0, first: !!document.querySelector('#homeIntro > h2 + p'), h0: h() }; if (d) { d.querySelector('summary').click(); r.opened = d.open; r.h1 = h(); d.querySelector('summary').click(); } return r; });
  ok(`the introduction is folded: heading and first paragraph shown, the rest (${fo.inner} letters) in a closed details that opens (${fo.h0}px → ${fo.h1}px)`, fo.has && fo.closed && fo.first && fo.inner > 900 && fo.opened && fo.h1 > fo.h0 * 3, JSON.stringify(fo));
  await p.evaluate(() => document.getElementById('btnOpenFishShop').click()); await p.waitForTimeout(500);
  ok('the introduction hides with the home view when a shop opens', await p.evaluate(() => !document.getElementById('homeIntro').offsetParent));
  await b.close();
  for (const f of ['devlog.html', 'en/devlog.html', 'ja/devlog.html']) { const d = fs.readFileSync(R + '/' + f, 'utf8');
    ok(`${f}: noindex and no ad client`, /<meta name="robots" content="noindex, follow"/.test(d) && /window\.ADSENSE_CLIENT = '';/.test(d)); }
  ok('sitemap leaves out the change log', !/devlog/.test(fs.readFileSync(R + '/sitemap.xml', 'utf8')));
  console.log(Rs.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`introtest pass=${Rs.filter(x => x.startsWith('PASS')).length} fail=${Rs.filter(x => x.startsWith('FAIL')).length}`);
})();
