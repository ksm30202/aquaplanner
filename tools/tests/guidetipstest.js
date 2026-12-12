// guide cards: no auto-generated care sentence repeated across the page; heater / cooling / predator / plant-eater facts are tags; the hand-written tips are there
const fs = require('fs'), path = require('path'); const R = process.argv[2] || '/home/user/aquaplanner';
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const NEW = ['kr_bitterling', 'kr_dace', 'wn_mm_cpd', 'tr_sae', 'tr_leopard_danio', 'tr_ranchu', 'tr_oscar', 'tr_flowerhorn'];
const PAGE = ['tr_neon', 'tr_guppy', 'tr_pea_puffer'];
for (const [lang, f, heater, gen] of [['ko', 'guide.html', '히터 필요', /중성 부근의 폭넓은|히터가 사실상 필요|6마리 이상 함께 기르는 것을 권장/], ['en', 'en/guide.html', 'Needs a heater', /range around neutral|heater is effectively required|keeping six or more together is recommended/], ['ja', 'ja/guide.html', 'ヒーター必要', /中性付近の幅広い|ヒーターが(事実上|実質的に)必要|6匹以上で飼うことがすすめられます/]]) {
  const g = fs.readFileSync(path.join(R, f), 'utf8'); const cards = [...g.matchAll(/<article class="card g" id="([^"]+)"[\s\S]*?<\/article>/g)].map(m => [m[1], m[0]]); const C = Object.fromEntries(cards);
  ok(`${lang}: ${cards.length} cards, none with the generated pH / heater / group sentences`, cards.length >= 329 && !gen.test(g));
  const cnt = {}; for (const [, c] of cards) for (const m of c.matchAll(/<li>(.*?)<\/li>/g)) { const k = m[1].replace(/\d+(\.\d+)?/g, '#'); cnt[k] = (cnt[k] || 0) + 1; }
  const rep = Object.entries(cnt).filter(([, n]) => n > 20); ok(`${lang}: no care tip appears on more than 20 cards`, !rep.length, rep.map(r => r[1] + ' ' + r[0].slice(0, 40)).join(' | '));
  ok(`${lang}: heater facts became tags (${(g.match(new RegExp('class="tag">' + heater + '<', 'g')) || []).length})`, (g.match(new RegExp('class="tag">' + heater + '<', 'g')) || []).length >= 100);
  ok(`${lang}: species that had only generated tips now have two written ones`, NEW.every(i => C[i] && (C[i].match(/<li>/g) || []).length >= 2), NEW.filter(i => !C[i] || (C[i].match(/<li>/g) || []).length < 2).join(','));
  ok(`${lang}: a card without tips still links to its care page`, PAGE.every(i => /<p class="more"><a href="fish-/.test(C[i])));
  ok(`${lang}: no empty tips box`, !/<summary>[^<]*<\/summary><ul><\/ul>/.test(g));
}
console.log(`pass=${pass} fail=${fail}`);
