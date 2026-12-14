// r262: Korean shopping list uses hand-made Coupang Partners links (per item, then per section), everything else stays a plain Naver search
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const base = S + '/sitec/site3/index.html', f = S + '/sitec/site3/__cp.html';
const src = fs.readFileSync(base, 'utf8');
const LINKS = "koLinks: { item: { pl_buce: 'https://link.coupang.com/a/item01' }, cat: { heater: 'https://link.coupang.com/a/heat01', filter_canister: 'https://link.coupang.com/a/filt01', plant: 'https://link.coupang.com/a/plnt01', hs_wood: 'https://evil.example/a/x' } } };";
fs.writeFileSync(f, src.replace("koLinks: { item: {}, cat: {} } };", LINKS));
async function rows(file, lang, preset) {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + file + '?lang=' + lang); await p.waitForTimeout(1200);
  await p.evaluate((pr) => { window.__apply(pr); window.__S.stockCounts = { tr_neon: 6 }; }, preset); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { document.querySelector('[data-list-open]').click(); const m = document.getElementById('listModal');
    return { links: [...m.querySelectorAll('a[data-buy-kind]')].map(a => ({ k: a.dataset.buyKind, ck: a.dataset.buyCat || '', href: a.href, rel: a.rel, name: a.closest('.buy-row').querySelector('.nm').textContent })), aff: m.querySelector('.buy-aff')?.textContent || '' }; });
  await b.close(); return { ...r, errs };
}
(async () => {
  const PRESET = process.argv[3] || 'intermediate';
  const plain = await rows(base, 'ko', PRESET);
  console.log('sections:', [...new Set(plain.links.map(l => l.ck || l.k))].join(','));
  ok('no links set → every Korean row is a plain Naver search, no disclosure', plain.links.every(l => l.href.startsWith('https://search.shopping.naver.com/') && !/sponsored/.test(l.rel)) && !plain.aff);
  ok('rows carry a section key (except livestock)', plain.links.filter(l => l.k !== 'stock').every(l => l.ck) && plain.links.some(l => l.k === 'stock'));
  const r = await rows(f, 'ko', PRESET);
  const by = (ck) => r.links.filter(l => l.ck === ck);
  const check = (ck, url) => by(ck).length ? by(ck).every(l => l.href === url && /\bsponsored\b/.test(l.rel)) : null;
  ['heater', 'filter_canister'].forEach(ck => { const c = check(ck, `https://link.coupang.com/a/${ck === 'heater' ? 'heat01' : 'filt01'}`); ok(`section link used for ${ck}`, c !== false, JSON.stringify(by(ck))); });
  const pl = by('plant');
  ok('preset has Bucephalandra and other plants', pl.some(l => l.href === 'https://link.coupang.com/a/item01') && pl.some(l => l.href === 'https://link.coupang.com/a/plnt01'), JSON.stringify(pl.map(l => l.name)));
  ok('plant rows: item link wins for Bucephalandra, section link for the rest', pl.length > 0 && pl.every(l => /sponsored/.test(l.rel) && (l.name === '부세파란드라' ? l.href === 'https://link.coupang.com/a/item01' : l.href === 'https://link.coupang.com/a/plnt01')), JSON.stringify(pl.map(l => l.name + ' ' + l.href)));
  ok('a link that is not link.coupang.com is ignored (plain search)', by('hs_wood').every(l => l.href.startsWith('https://search.shopping.naver.com/') && !/sponsored/.test(l.rel)));
  const unmapped = r.links.filter(l => l.k !== 'stock' && !['heater', 'filter_canister', 'plant'].includes(l.ck));
  ok('sections without a link stay plain and unsponsored', unmapped.every(l => l.href.startsWith('https://search.shopping.naver.com/') && !/sponsored/.test(l.rel)), JSON.stringify(unmapped.filter(l => !l.href.startsWith('https://search.shopping'))));
  ok('livestock stays plain', r.links.filter(l => l.k === 'stock').every(l => l.href.startsWith('https://search.shopping.naver.com/') && !/sponsored/.test(l.rel)));
  ok('Coupang disclosure sentence shown', r.aff === '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.', r.aff);
  const en = await rows(f, 'en', PRESET);
  ok('English list unaffected by Korean links (Amazon tag)', en.links.every(l => /amazon\.com\/s\?k=.+&tag=aquarium04e-20$/.test(l.href)));
  ok('no page errors', !plain.errs.length && !r.errs.length && !en.errs.length, plain.errs.concat(r.errs, en.errs).join('|'));
  fs.unlinkSync(f); console.log(`cplinktest pass=${pass} fail=${fail}`); })();
