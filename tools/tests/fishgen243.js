// species pages (ko / en / ja): built from the app's own data and compatibility check (so they never disagree with the simulator),
// the guide card, and the hand-written notes in fishnotes.<lang>.json.  Also links the guide cards to the pages and lists them in sitemap.xml.
// node fishgen.js <scratch (holds sitev/site3 built from the current index.html)> <repo> <outdir>
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [root, repo, out] = process.argv.slice(2);
const DATE = '2026-12-10';
const SLUG = { tr_neon: 'neon-tetra', tr_cardinal: 'cardinal-tetra', tr_guppy: 'guppy', tr_cory_panda: 'panda-corydoras', tr_cory_sterbai: 'sterbai-corydoras', tr_otocinclus: 'otocinclus', tr_betta: 'betta', tr_platy: 'platy', tr_zebra_danio: 'zebra-danio', tr_angelfish: 'angelfish', tr_honey_gourami: 'honey-gourami', sh_cherry: 'cherry-shrimp', tr_harlequin: 'harlequin-rasbora', tr_ember: 'ember-tetra', tr_rummynose: 'rummynose-tetra', tr_kuhli: 'kuhli-loach', tr_ancistrus: 'bristlenose-pleco', tr_cherry_barb: 'cherry-barb', tr_pygmy_cory: 'pygmy-corydoras', tr_dwarf_gourami: 'dwarf-gourami', tr_white_cloud: 'white-cloud-minnow', tr_ramirezi: 'german-blue-ram', sh_amano: 'amano-shrimp', tr_goldfish: 'oranda-goldfish', tr_black_neon: 'black-neon-tetra', tr_endlers_guppy: 'endlers-livebearer', tr_black_molly: 'black-molly', tr_tiger_barb: 'tiger-barb', tr_pea_puffer: 'pea-puffer', tr_swordtail: 'swordtail', tr_serpae: 'serpae-tetra', sh_cpo: 'cpo-crayfish', tr_discus: 'discus', tr_chili_rasbora: 'chili-rasbora', tr_lemon_tetra: 'lemon-tetra', tr_glowlight: 'glowlight-tetra' };
const IDS = Object.keys(SLUG);
const CAP = { tr_betta: 1 };   // males fight: one per tank whatever the stocking figure says
// Korean particles written as 을(를) / 와(과) in the app's messages: pick the right one from the last Hangul syllable before it
const josa = (s) => s.replace(/([가-힣])([^가-힣]*?)(을\(를\)|와\(과\))/g, (m, c, mid, j) => { const jg = (c.charCodeAt(0) - 0xAC00) % 28 !== 0; return c + mid + (j[0] === '을' ? (jg ? '을' : '를') : (jg ? '과' : '와')); });
const POPULAR = [...IDS, 'tr_harlequin', 'tr_ember', 'tr_rummynose', 'tr_kuhli', 'tr_ancistrus', 'tr_cherry_barb', 'tr_black_neon', 'tr_pygmy_cory', 'tr_endlers_guppy', 'tr_black_molly', 'tr_dwarf_gourami', 'tr_white_cloud', 'tr_ramirezi', 'sh_amano', 'tr_tiger_barb', 'tr_pea_puffer', 'tr_goldfish', 'tr_oscar', 'tr_discus', 'tr_swordtail', 'tr_serpae', 'sh_cpo'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jong = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const T = {
  ko: { tpl: 'article-compat.html', guide: 'guide.html', dir: '', app: (id) => `index.html?fish=${id}`,
    title: (n) => `${n} 키우기: 수온·pH·어항 크기·합사 | 수조다`,
    desc: (n, s) => `${n} 사육 정보. 다 자란 크기 ${s.sizeCm}cm, 수온 ${s.temp[0]}~${s.temp[1]}°C, pH ${s.ph[0]}~${s.ph[1]}. 어항 크기별 권장 마릿수와 함께 기르기 좋은 종, 피해야 할 종을 정리했습니다.`,
    h1: (n) => `${n} 키우기`, crumb: ['수조다', '생물·수초 도감'], art: '일러스트', about: (n) => `${n}${jong(n) ? '은' : '는'} 어떤 생물인가요`,
    glance: '한눈에 보기', rows: ['다 자란 크기', '적정 수온', '적정 pH', '수류', '무리'], size: (v) => `약 ${v}cm`, groupY: '6마리 이상 무리 사육 권장', groupN: '무리를 이루지 않음',
    care: '사육 포인트', tank: '어항 크기별 권장 마릿수',
    tankLead: (n) => `${n}만 기를 때, 다 자란 크기를 기준으로 수조다 시뮬레이터의 생물 수용률이 60%를 넘지 않는, 여유를 둔 마릿수입니다. 다른 생물을 함께 넣으면 그만큼 줄여야 합니다.`,
    th: ['어항', '물 양', '권장 마릿수'], vol: (l) => `약 ${l}L`, upTo: (n) => `${n}마리까지`, tooSmall: '이 크기는 권하지 않아요', few: (n, g) => `${n}마리까지 (무리 ${g}마리에 못 미침)`,
    good: '함께 기르기 좋은 종', goodLead: '적정 수온과 pH가 넉넉히 겹치고, 시뮬레이터의 합사 점검에서 서로 문제가 없는 종입니다.', shared: (t, p) => `함께 맞는 수온 ${t[0]}~${t[1]}°C · pH ${p[0]}~${p[1]}`,
    goodNone: '주요 인기 어종 가운데에는 이 조건을 넉넉히 함께 맞출 수 있는 종이 없어요. 같은 종끼리 기르는 어항을 권합니다.',
    bad: '함께 두면 안 되는 종', badLead: '시뮬레이터의 합사 점검에서 위험이나 주의가 나오는 조합입니다.', badNone: '주요 인기 어종 가운데에는 합사 점검에서 걸리는 조합이 없습니다. 그래도 입에 들어갈 만큼 작은 생물과는 함께 두지 않는 것이 안전합니다.',
    cta: (n) => `🐟 ${n}${jong(n) ? '을' : '를'} 내 어항 조건으로 확인하기`, ctaNote: '수조 크기와 장비, 이미 넣은 생물에 맞춰 궁합과 수용률을 바로 계산해 줍니다.',
    back: '← 생물·수초 도감', src: '수치와 합사 판정은 수조다 시뮬레이터의 데이터와 같은 기준입니다. 개체와 환경에 따라 다를 수 있습니다.', by: '작성: Seongmin Kim · 2026년 12월 6일', more: '키우는 법 보기 →', pub: '수조다' },
  en: { tpl: 'en/article-compat.html', guide: 'en/guide.html', dir: 'en/', app: (id) => `../index.html?lang=en&fish=${id}`,
    title: (n) => `${n} care: temperature, pH, tank size and tank mates | Sujoda`,
    desc: (n, s) => `${n} care sheet: adult size ${s.sizeCm} cm, ${s.temp[0]}–${s.temp[1]}°C, pH ${s.ph[0]}–${s.ph[1]}, how many fit in each tank size, good tank mates and species to avoid.`,
    h1: (n) => `${n} care guide`, crumb: ['Sujoda', 'Species & Plant Guide'], art: 'illustration', about: (n) => `About the ${n.toLowerCase()}`,
    glance: 'At a glance', rows: ['Adult size', 'Temperature', 'pH', 'Flow', 'Group'], size: (v) => `about ${v} cm`, groupY: 'Keep in a group of six or more', groupN: 'Does not school',
    care: 'Care notes', tank: 'How many per tank size',
    tankLead: (n) => `For a tank holding only ${n.toLowerCase()}, at adult size: the number that keeps stocking in the Sujoda simulator at or below 60%, which leaves a margin. With other animals in the tank, reduce it accordingly.`,
    th: ['Tank', 'Water', 'Recommended'], vol: (l) => `about ${l} L`, upTo: (n) => `up to ${n}`, tooSmall: 'Not recommended at this size', few: (n, g) => `up to ${n} (short of a group of ${g})`,
    good: 'Good tank mates', goodLead: 'Species whose temperature and pH ranges overlap comfortably and that pass the simulator\'s compatibility check in both directions.', shared: (t, p) => `shared range ${t[0]}–${t[1]}°C · pH ${p[0]}–${p[1]}`,
    goodNone: 'None of the popular species shares these conditions comfortably. A tank of this species alone is advised.',
    bad: 'Species to avoid', badLead: 'Combinations that the simulator\'s compatibility check flags as a risk or a caution.', badNone: 'None of the popular species is flagged by the compatibility check. It is still safer not to keep it with anything small enough to fit in its mouth.',
    cta: (n) => `🐟 Check ${n.toLowerCase()} against your own tank`, ctaNote: 'The simulator works out compatibility and stocking for your tank size, equipment and the animals already in it.',
    back: '← Species & Plant Guide', src: 'Figures and compatibility use the same data as the Sujoda simulator. Individual animals and conditions vary.', by: 'Written by: Seongmin Kim · December 6, 2026', more: 'Care guide →', pub: 'Sujoda' },
  ja: { tpl: 'ja/article-compat.html', guide: 'ja/guide.html', dir: 'ja/', app: (id) => `../index.html?lang=ja&fish=${id}`,
    title: (n) => `${n}の飼い方：水温・pH・水槽サイズ・混泳 | スジョダ`,
    desc: (n, s) => `${n}の飼育情報。成体の大きさ${s.sizeCm}cm、水温${s.temp[0]}〜${s.temp[1]}°C、pH ${s.ph[0]}〜${s.ph[1]}。水槽サイズ別のおすすめ匹数と、混泳に向く種類・避けたい種類をまとめました。`,
    h1: (n) => `${n}の飼い方`, crumb: ['スジョダ', '生体・水草図鑑'], art: 'イラスト', about: (n) => `${n}はどんな生き物？`,
    glance: 'ひと目でわかる', rows: ['成体の大きさ', '適正水温', '適正pH', '水流', '群れ'], size: (v) => `約${v}cm`, groupY: '6匹以上の群れで飼うのがおすすめ', groupN: '群れを作らない',
    care: '飼育のポイント', tank: '水槽サイズ別のおすすめ匹数',
    tankLead: (n) => `${n}だけを飼う場合に、成体の大きさを基準として、スジョダのシミュレーターの収容率が60%を超えない、余裕をもたせた匹数です。ほかの生き物も入れる場合はその分減らしてください。`,
    th: ['水槽', '水量', 'おすすめ匹数'], vol: (l) => `約${l}L`, upTo: (n) => `${n}匹まで`, tooSmall: 'このサイズはおすすめしません', few: (n, g) => `${n}匹まで（群れの${g}匹に届きません）`,
    good: '混泳に向く種類', goodLead: '適正水温とpHが十分に重なり、シミュレーターの混泳チェックでお互いに問題が出ない種類です。', shared: (t, p) => `共通の適正水温 ${t[0]}〜${t[1]}°C · pH ${p[0]}〜${p[1]}`,
    goodNone: '主な人気種の中には、この条件を十分に一緒に満たせる種類がいません。同じ種類だけの水槽をおすすめします。',
    bad: '一緒にしないほうがよい種類', badLead: 'シミュレーターの混泳チェックで危険または注意が出る組み合わせです。', badNone: '主な人気種の中には、混泳チェックで引っかかる組み合わせはありません。それでも、口に入るほど小さい生き物とは一緒にしないほうが安全です。',
    cta: (n) => `🐟 ${n}を自分の水槽の条件で確認する`, ctaNote: '水槽サイズと機材、すでに入れた生き物に合わせて、相性と収容率をすぐに計算します。',
    back: '← 生体・水草図鑑', src: '数値と混泳の判定はスジョダのシミュレーターのデータと同じ基準です。個体や環境によって異なることがあります。', by: '執筆: Seongmin Kim · 2026年12月6日', more: '飼い方を見る →', pub: 'スジョダ' } };
const CSS = '.ft{width:100%;border-collapse:collapse;font-size:.92rem}.ft th,.ft td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--border)}.ft th{color:var(--muted);font-weight:600}.ft tr:last-child td{border-bottom:0}figure.ph img{background:#0a2238}.glance{max-width:520px}\n';
(async () => {
  const b = await chromium.launch(); const made = [];
  for (const lang of ['ko', 'en', 'ja']) { const t = T[lang];
    const NOTES = JSON.parse(fs.readFileSync(path.join(root, `fishnotes.${lang}.json`), 'utf8'));
    const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __R(); });
    const data = await p.evaluate(({ ids, POPULAR }) => {
      const sp = (id) => __SP.find(s => s.id === id), grp = (s) => (s.schooling ? 6 : 1);
      // reasons about this tank's water, filter, flow or stocking are not about the pair
      const pairOnly = (r) => r.reasons.filter(x => x.level !== 'info' && !/현재 수온|현재 pH|여과기|수용률|수류|^Water |^pH |filter|Stocking|flow|現在|ろ過|収容率|水流/.test(x.text));
      const res = {};
      for (const id of ids) { const A = sp(id); const tanks = [];
        for (const tk of ['tank30', 'tank45', 'tank60', 'tank90', 'tank120']) { const K = __TP.find(x => x.id === tk); __S.tankPresetId = tk; let best = 0;
          __S.stockCounts = { [id]: 1 }; __R(); const small = __compat(A).reasons.some(x => x.level === 'bad' && /수조가 작음|Tank too small|水槽が小さい/.test(x.text));   // the simulator's own tank-length check (recommended minimum per species)
          const fits = !small && K.w >= A.sizeCm * 4.5 && (A.shape !== 'angel' || K.h >= 45);   // room to swim; angelfish need height
          if (fits) for (let n = 1; n <= 300; n++) { __S.stockCounts = { [id]: n }; __R(); if ((__S.computed.stockingPctAdult ?? __S.computed.stockingPct) > 60) break; best = n; }
          tanks.push({ w: K.w, d: K.d, h: K.h, liters: Math.round(K.w * K.d * K.h / 1000 * 0.9), n: best }); }
        __S.tankPresetId = 'tank120'; const good = [], bad = [];
        const solo = (X) => { __S.stockCounts = { [X.id]: grp(X) }; __R(); return new Set(pairOnly(__compat(X)).map(x => x.text)); }; const soloA = solo(A);
        for (const B of __SP) { if (B.id === id || !['tropical', 'shrimp'].includes(B.cat)) continue;
          const soloB = solo(B); __S.stockCounts = { [id]: grp(A), [B.id]: grp(B) }; __R();
          const ra = pairOnly(__compat(A)).filter(x => !soloA.has(x.text)), rb = pairOnly(__compat(B)).filter(x => !soloB.has(x.text)); const rs = [...ra, ...rb];
          const tr = [Math.max(A.temp[0], B.temp[0]), Math.min(A.temp[1], B.temp[1])], pr = [Math.max(A.ph[0], B.ph[0]), Math.min(A.ph[1], B.ph[1])];
          const pop = POPULAR.indexOf(B.id);
          if (rs.length) bad.push({ id: B.id, name: B.name, shape: B.shape, lvl: rs.some(x => x.level === 'bad') ? 'bad' : 'warn', why: (ra[0] || rb[0]).text, pop });
          else if (tr[1] - tr[0] >= 3 && pr[1] - pr[0] >= 0.6) good.push({ id: B.id, name: B.name, shape: B.shape, sizeCm: B.sizeCm, diet: B.diet, tr, pr: pr.map(x => Math.round(x * 10) / 10), pop });
        }
        res[id] = { sp: A, tanks, good, bad };
      }
      return res; }, { ids: IDS, POPULAR });
    await p.close();
    const guide = fs.readFileSync(path.join(repo, t.guide), 'utf8'), tpl = fs.readFileSync(path.join(repo, t.tpl), 'utf8');
    fs.mkdirSync(path.join(out, t.dir), { recursive: true });
    const short = (x) => (NOTES[x.id]?.name) || x.name[lang].split(' (')[0].split('（')[0];
    const pick = (list, n) => { const seen = {}; return list.slice().sort((a, b) => (a.pop < 0 ? 999 : a.pop) - (b.pop < 0 ? 999 : b.pop)).filter(x => x.pop >= 0 && (seen[x.shape] = (seen[x.shape] || 0) + 1) <= 2).slice(0, n); };
    for (const id of IDS) { const d = data[id], s = d.sp, note = NOTES[id], name = short(s), file = `fish-${SLUG[id]}.html`, pre = lang === 'ko' ? '' : '../';
      const card = (guide.match(new RegExp(`<article class="card g" id="${id}"[\\s\\S]*?</article>`)) || [''])[0];
      if (!card) throw new Error('no guide card ' + id + ' ' + lang);
      const tags = [...card.matchAll(/<span class="tag">(.*?)<\/span>/g)].map(m => m[1]), tips = [...card.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]);
      const flow = [...card.matchAll(/<dd>(.*?)<\/dd>/g)].map(m => m[1])[3] || '';
      // pairs the simulator's check lets through but that are commonly advised against: not recommended on the pages
      const isShrimp = (x) => x.shape === 'shrimp', avoid = (a, b) => a.id === 'tr_pea_puffer' || b.id === 'tr_pea_puffer' || (a.id === 'tr_betta' && (['guppy', 'gourami', 'angel', 'betta'].includes(b.shape) || isShrimp(b))) || (isShrimp(a) && b.shape !== 'cory' && b.id !== 'tr_kuhli' && b.diet !== 'herbivore' && (b.sizeCm > 5.5 || b.diet === 'carnivore'));
      d.good = d.good.filter(x => !avoid(s, x) && !avoid(x, s));
      const good = pick(d.good, 8), bad = pick(d.bad.slice().sort((a, b) => (a.lvl === 'bad' ? 0 : 1) - (b.lvl === 'bad' ? 0 : 1)), 6);
      const link = (x) => `<a href="${SLUG[x.id] ? `fish-${SLUG[x.id]}.html` : `guide.html#${x.id}`}">${esc(short(x))}</a>`;
      const g = s.schooling ? 6 : 1, sep = lang === 'ko' ? '~' : (lang === 'en' ? '–' : '〜');
      const cta = `<a class="cta" href="${t.app(id)}">${esc(t.cta(name))}</a>`;
      const main = `<main>
<p class="muted"><a href="${lang === 'ko' ? 'index.html' : '../index.html?lang=' + lang}">${t.crumb[0]}</a> › <a href="guide.html">${t.crumb[1]}</a> › ${esc(name)}</p>
<h1>${esc(t.h1(name))}</h1>
<p class="lead">${esc(note.lead)}</p>
<p class="muted">${t.by}</p>
<figure class="ph"><img src="${pre}img/${id}.jpg" width="480" height="300" alt="${esc(name)} ${t.art}"><figcaption>${esc(s.name[lang])}${lang !== 'en' ? ` · ${esc(s.name.en)}` : ''}${note.sci ? ` · <i>${esc(note.sci)}</i>` : ''} (${t.art})</figcaption></figure>
<h2>${t.glance}</h2>
<p>${tags.map(x => `<span class="tag">${x}</span>`).join('')}</p>
<div class="card glance"><dl><dt>${t.rows[0]}</dt><dd>${t.size(s.sizeCm)}</dd><dt>${t.rows[1]}</dt><dd>${s.temp[0]}${sep}${s.temp[1]}°C</dd><dt>${t.rows[2]}</dt><dd>${s.ph[0]}${sep}${s.ph[1]}</dd><dt>${t.rows[3]}</dt><dd>${flow}</dd><dt>${t.rows[4]}</dt><dd>${s.schooling ? t.groupY : t.groupN}</dd></dl></div>
<p>${cta}<br><span class="muted">${t.ctaNote}</span></p>
<h2>${esc(t.about(name))}</h2>
${note.about.map(x => `<p>${esc(x)}</p>`).join('\n')}
<h2>${t.care}</h2>
<ul>${[...(note.care || []).map(esc), ...tips].map(x => `<li>${x}</li>`).join('')}</ul>
<h2>${t.tank}</h2>
<p>${esc(t.tankLead(name))}${note.tankNote ? ' <b>' + esc(note.tankNote) + '</b>' : ''}</p>
<div class="card"><table class="ft"><thead><tr>${t.th.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>
${d.tanks.map(k => ({ ...k, n: Math.min(k.n, CAP[id] || 999, id === 'tr_pea_puffer' ? Math.max(1, Math.floor(k.liters / 15)) : 999) })).map(k => `<tr><td>${k.w}×${k.d}×${k.h}cm</td><td>${t.vol(k.liters)}</td><td>${k.n < 1 ? t.tooSmall : (k.n < g ? t.few(k.n, g) : t.upTo(k.n))}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>${t.good}</h2>
<p>${t.goodLead}${note.goodNote ? ' ' + esc(note.goodNote) : ''}</p>
${good.length ? `<ul>${good.map(x => `<li><b>${link(x)}</b> <span class="muted">${t.shared(x.tr, x.pr)}</span></li>`).join('')}</ul>` : `<p>${t.goodNone}</p>`}
<h2>${t.bad}</h2>
${bad.length ? `<p>${t.badLead}</p>\n<ul>${bad.map(x => `<li><b>${link(x)}</b> — ${esc(josa(x.why.replace(/^기존 |^既存の/, '').replace(/^May eat your /, 'May eat ')))}</li>`).join('')}</ul>` : `<p>${t.badNone}</p>`}
<p>${cta}</p>
<p class="muted">${t.src}</p>
<p><a href="guide.html#${id}">${t.back}</a></p>
</main>`;
      const title = t.title(name), desc = t.desc(name, s), url = `https://sujoda.kr/${t.dir}${file}`;
      let h = tpl.replace(/<main>[\s\S]*<\/main>/, () => main).replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, (m, a) => a + esc(desc)).replace(/(<meta property="og:title" content=")[^"]*/, (m, a) => a + esc(t.h1(name))).replace(/(<meta property="og:description" content=")[^"]*/, (m, a) => a + esc(desc))
        .replace(/article-compat\.html/g, file).replace('</style>', CSS + '</style>');
      const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: t.h1(name), description: desc, inLanguage: lang, image: `https://sujoda.kr/img/${id}.jpg`, datePublished: IDS.indexOf(id) < 12 ? '2026-12-06' : IDS.indexOf(id) < 24 ? '2026-12-08' : DATE, dateModified: DATE, author: { '@type': 'Person', name: 'Seongmin Kim' }, publisher: { '@type': 'Organization', name: t.pub, url: 'https://sujoda.kr/' }, mainEntityOfPage: url };
      h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '').replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
      fs.writeFileSync(path.join(out, t.dir, file), h); made.push([lang, id, good.length, bad.map(x => x.id + ':' + x.why).join(' | '), d.tanks.map(k => k.n).join('/')]);
    }
    // guide cards link to the pages (idempotent)
    let gh = guide.replace(/<p class="more"><a href="fish-[^"]*">.*?<\/a><\/p>\n?/g, '');
    for (const id of IDS) gh = gh.replace(new RegExp(`(<article class="card g" id="${id}"[\\s\\S]*?)</article>`), (m, a) => `${a}<p class="more"><a href="fish-${SLUG[id]}.html">${t.more}</a></p>\n</article>`);
    if (!/\.card \.more\{/.test(gh)) gh = gh.replace('</style>', '.card .more{margin:8px 0 0;font-size:.86rem;font-weight:700;white-space:nowrap}\n</style>');
    fs.writeFileSync(path.join(out, t.guide), gh);
  }
  await b.close();
  // sitemap (idempotent)
  let sm = fs.readFileSync(path.join(repo, 'sitemap.xml'), 'utf8').replace(/ {2}<url><loc>https:\/\/sujoda\.kr\/(en\/|ja\/)?fish-[^\n]*\n/g, '');
  const rows = IDS.map(id => { const f = `fish-${SLUG[id]}.html`, alt = `<xhtml:link rel="alternate" hreflang="ko" href="https://sujoda.kr/${f}"/><xhtml:link rel="alternate" hreflang="en" href="https://sujoda.kr/en/${f}"/><xhtml:link rel="alternate" hreflang="ja" href="https://sujoda.kr/ja/${f}"/>`;
    return ['', 'en/', 'ja/'].map(d => `  <url><loc>https://sujoda.kr/${d}${f}</loc><lastmod>${DATE}</lastmod>${alt}</url>\n`).join(''); }).join('');
  sm = sm.replace('</urlset>', rows + '</urlset>'); fs.writeFileSync(path.join(out, 'sitemap.xml'), sm);
  fs.writeFileSync(path.join(root, 'out', 'fishgen.json'), JSON.stringify(made, null, 1));
  console.log('pages', made.length);
})();
