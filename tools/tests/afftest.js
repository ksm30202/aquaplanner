// r260/r261 (live Amazon US ID; ko livestock stays plain; {k} section in the ko template): shopping-list affiliate links stay plain until an ID is set; once set they carry the tag, rel="sponsored" and a disclosure.
// Terms and privacy pages (ko/en/ja) state the affiliate links, the governing law and the new limits.
const { chromium } = require('playwright'); const S = process.argv[2], R = process.argv[3] || '/home/user/aquaplanner'; const fs = require('fs');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const base = S + '/sitec/site3/index.html', aff = S + '/sitec/site3/__aff.html';
const SRC = fs.readFileSync(base, 'utf8'); if (!SRC.includes("const AFFILIATE = { amazonCom: 'aquarium04e-20', amazonJp: '', koTemplate: '', koNote: '',")) throw new Error('AFFILIATE line not found: update afftest');
fs.writeFileSync(aff, SRC.replace("const AFFILIATE = { amazonCom: 'aquarium04e-20', amazonJp: '', koTemplate: '', koNote: '',",
  "const AFFILIATE = { amazonCom: 'sjtest-20', amazonJp: 'sjtest-22', koTemplate: 'https://partner.example/search?q={q}&k={k}&id=sj', koNote: '이 목록은 테스트 제휴 링크예요.',"));
async function list(b, file, lang) {
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + file + '?lang=' + lang); await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__S.stockCounts = { tr_neon: 6 }; });
  const r = await p.evaluate(() => { const b = document.querySelector('[data-list-open]'); if (!b) return null; b.click();
    const m = document.getElementById('listModal'); return { open: m.classList.contains('open'), links: [...m.querySelectorAll('a[data-buy-kind]')].map(a => ({ href: a.href, rel: a.rel, k: a.dataset.buyKind })), aff: m.querySelector('.buy-aff')?.textContent || '' }; });
  await p.close(); return { r, errs };
}
(async () => { const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) {
    const { r, errs } = await list(b, base, lang);
    ok(`${lang}: list opens with tank and livestock search links`, r && r.open && r.links.some(l => l.k === 'stock') && r.links.some(l => l.k !== 'stock'), JSON.stringify(r && r.links.length));
    if (!r || !r.links.length) continue;
    const host = lang === 'ko' ? 'search.shopping.naver.com' : lang === 'ja' ? 'www.amazon.co.jp' : 'www.amazon.com';
    if (lang === 'en') ok('en: live Amazon US ID → every link tagged aquarium04e-20, sponsored, Amazon disclosure', r.links.every(l => new URL(l.href).host === host && /&tag=aquarium04e-20$/.test(l.href) && /\bsponsored\b/.test(l.rel)) && /Amazon Associate/.test(r.aff), r.links[0].href);
    else ok(`${lang}: no ID → plain shop search, no tag, no sponsored, no disclosure`, r.links.every(l => new URL(l.href).host === host && !/[?&]tag=/.test(l.href) && !/sponsored/.test(l.rel)) && !r.aff);
    const a = await list(b, aff, lang);
    const want = lang === 'ko' ? (l => l.k === 'stock' ? l.href.startsWith('https://search.shopping.naver.com/') : (l.href.startsWith('https://partner.example/search?q=') && l.href.endsWith(`&k=${l.k}&id=sj`))) : lang === 'ja' ? (l => /amazon\.co\.jp\/s\?k=.+&tag=sjtest-22$/.test(l.href)) : (l => /amazon\.com\/s\?k=.+&tag=sjtest-20$/.test(l.href));
    ok(`${lang}: ID set → affiliate link (ko: section passed as k, live animals stay plain)`, a.r.links.every(want), a.r.links.map(l => l.k + ' ' + l.href).join(' | '));
    ok(`${lang}: ID set → rel sponsored only on affiliate links`, a.r.links.every(l => /noopener/.test(l.rel) && (/\bsponsored\b/.test(l.rel) === !(lang === 'ko' && l.k === 'stock'))));
    ok(`${lang}: ID set → disclosure shown`, lang === 'ko' ? a.r.aff === '이 목록은 테스트 제휴 링크예요.' : /Amazon/.test(a.r.aff), a.r.aff);
    ok(`${lang}: no page errors`, !errs.length && !a.errs.length, errs.concat(a.errs).join('|'));
  }
  fs.unlinkSync(aff);
  const T = { ko: fs.readFileSync(R + '/terms.html', 'utf8'), en: fs.readFileSync(R + '/en/terms.html', 'utf8'), ja: fs.readFileSync(R + '/ja/terms.html', 'utf8') };
  ok('terms: affiliate section in all languages', /제휴 링크일 수 있습니다/.test(T.ko) && /As an Amazon Associate/.test(T.en) && /Amazonのアソシエイト/.test(T.ja));
  ok('terms: governing law in all languages', /대한민국 법률/.test(T.ko) && /laws of the Republic of Korea/.test(T.en) && /大韓民国の法律/.test(T.ja));
  ok('terms: source code is not licensed', /별도 라이선스가 없으므로/.test(T.ko) && /there is no licence/.test(T.en) && /別途のライセンスはなく/.test(T.ja));
  ok('terms: release / electrical safety notes', ['자연에 풀어 주지', 'Never release', '自然に放さない'].every((w, i) => Object.values(T)[i].includes(w)) && ['전기 안전', 'electrical safety', '電気の安全'].every((w, i) => Object.values(T)[i].includes(w)));
  ok('terms: sections numbered 1–9 in order', Object.values(T).every(t => { const n = [...t.matchAll(/<h2>(\d+)\./g)].map(m => +m[1]); return n.join() === '1,2,3,4,5,6,7,8,9'; }));
  ok('terms/privacy: new effective date', Object.values(T).every(t => /2026年12月14日|2026년 12월 14일|December 14, 2026/.test(t)) && ['', 'en/', 'ja/'].every(d => /2026年12月14日|2026년 12월 14일|December 14, 2026/.test(fs.readFileSync(R + '/' + d + 'privacy.html', 'utf8'))));
  ok('privacy: shopping link cookies explained', /구매 링크<\/b>/.test(fs.readFileSync(R + '/privacy.html', 'utf8')) && /Shopping links<\/b>/.test(fs.readFileSync(R + '/en/privacy.html', 'utf8')) && /購入リンク<\/b>/.test(fs.readFileSync(R + '/ja/privacy.html', 'utf8')));
  ok('sitemap lastmod updated for terms/privacy', (fs.readFileSync(R + '/sitemap.xml', 'utf8').match(/(privacy|terms)\.html<\/loc><lastmod>2026-12-14/g) || []).length === 6);
  await b.close(); console.log(`afftest pass=${pass} fail=${fail}`); })();
