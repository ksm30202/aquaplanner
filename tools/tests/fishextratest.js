// fish pages carry their own lifespan/breeding and common-mistakes sections, and no care tip is copied across many pages
const fs = require('fs'), path = require('path'); const R = process.argv[2] || '/home/user/aquaplanner';
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const H = { ko: ['', '사육 포인트'], en: ['en/', 'Care notes'], ja: ['ja/', '飼育のポイント'] };
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, ' ');
for (const [lang, [d, care]] of Object.entries(H)) {
  const files = fs.readdirSync(path.join(R, d)).filter(f => /^fish-.*\.html$/.test(f)); const C = {}, bad = [], lens = [];
  for (const f of files) { const s = fs.readFileSync(path.join(R, d, f), 'utf8'), m = s.match(/<main>([\s\S]*)<\/main>/)[1];
    const life = (m.match(/<h2 id="life">[^<]+<\/h2>\n<p>([^<]{40,})<\/p>/) || [])[1], mis = (m.match(/<h2 id="mistakes">[^<]+<\/h2>\n<ul>([\s\S]*?)<\/ul>/) || [])[1];
    const nm = mis ? (mis.match(/<li>/g) || []).length : 0; if (!life || nm !== 3) bad.push(f + ':' + !!life + '/' + nm);
    const i = m.indexOf(`<h2>${care}</h2>`), cu = m.slice(m.indexOf('<ul>', i), m.indexOf('</ul>', i)); const items = [...cu.matchAll(/<li>(.*?)<\/li>/g)].map(x => strip(x[1]).replace(/\d+(\.\d+)?/g, '#'));
    if (items.length < 2 || m.indexOf('id="life"') < i) bad.push(f + ':care');
    for (const x of new Set(items)) C[x] = (C[x] || 0) + 1; lens.push(strip(m).replace(/\s+/g, '').length); }
  ok(`${lang}: all ${files.length} fish pages have a lifespan/breeding paragraph and three common mistakes, after the care notes`, files.length >= 36 && !bad.length, bad.join(' '));
  const rep = Object.entries(C).filter(([, c]) => c >= 3); ok(`${lang}: no care tip appears on three or more pages`, !rep.length, rep.map(r => r[1] + ' ' + r[0].slice(0, 50)).join(' | '));
  const all = files.map(f => strip(fs.readFileSync(path.join(R, d, f), 'utf8').match(/<main>([\s\S]*)<\/main>/)[1].match(/id="life"[\s\S]*?<\/ul>/)[0]));
  ok(`${lang}: the new sections differ from page to page`, new Set(all).size === files.length);
}
const sm = fs.readFileSync(path.join(R, 'sitemap.xml'), 'utf8'); ok('sitemap: fish pages carry the new modified date', (sm.match(/fish-[^<]*<\/loc><lastmod>2026-12-11/g) || []).length === 108);
console.log(`pass=${pass} fail=${fail}`);
