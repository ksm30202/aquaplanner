// r192: finder trait questions rank the candidates.  node findqtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 360], ['en', 1280], ['ja', 390]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    await p.click('#btnHomeFind'); await p.waitForTimeout(300); const before = reqs.length;
    const st = () => p.evaluate(() => { const m = document.getElementById('findModal'); const cards = [...m.querySelectorAll('.find-card')];
      return { ids: cards.map(c => c.dataset.findId.replace('kr_', '')), n: cards.map(c => +c.dataset.findN), score: cards.map(c => (c.querySelector('.find-score') || {}).textContent || ''), out: cards.map(c => !!c.querySelector('.find-out')),
        on: [...m.querySelectorAll('.find-chip.on')].map(x => x.dataset.findQ + '=' + x.dataset.findV), chips: m.querySelectorAll('.find-chip').length, qs: m.querySelectorAll('.find-q').length, head: (document.getElementById('findListHead') || {}).textContent || '', warn: !!m.querySelector('.find-warn'),
        txt: m.textContent, sw: document.documentElement.scrollWidth <= innerWidth, fit: [...m.querySelectorAll('.find-chip, .find-card')].every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }) }; });
    const tap = async (q, v) => { await p.evaluate(([q, v]) => document.querySelector(`#findModal [data-find-q="${q}"][data-find-v="${v}"]`).click(), [q, v]); await p.waitForTimeout(120); };
    const grp = async (k) => { await p.evaluate((k) => document.querySelector(`#findModal [data-find-group="${k}"]`).click(), k); await p.waitForTimeout(200); };
    let a = await st();
    ok(`${lang}: five optional questions with 18 answers, nothing chosen, no candidates yet`, a.qs === 5 && a.chips === 18 && a.on.length === 0 && a.ids.length === 0 && !/undefined/.test(a.txt) && a.fit && a.sw, JSON.stringify([a.qs, a.chips, a.fit, a.sw]));
    // questions alone: best twelve of all 61
    await tap('barb', '2'); await tap('pat', 'b'); await tap('hab', 'r'); await tap('sys', 'n'); a = await st();
    ok(`${lang}: questions alone show the twelve best of all 64, best first`, a.ids.length === 12 && a.n.every((x, i) => i === 0 || a.out[i - 1] !== a.out[i] || x <= a.n[i - 1]) && a.on.length === 4 && !a.warn, JSON.stringify([a.ids, a.n]));
    ok(`${lang}: barbelled, barred, riffle, Nakdong → Kichulchoia and the king spined loach lead with 4/4`, ['niwaella', 'longbody_loach'].every(x => a.ids.slice(0, 2).includes(x)) && /4\/4/.test(a.score[0]) && /4\/4/.test(a.score[1]) && !a.out[0] && !a.ids.slice(0, 2).includes('spined_loach'), JSON.stringify([a.ids.slice(0, 4), a.score.slice(0, 4)]));
    // within a group
    await grp('loach'); a = await st(); const ix = (id) => a.ids.indexOf(id);
    ok(`${lang}: in the loach group all eleven stay, ranked; Nakdong puts the king loach above the Korean spined loach, which is marked out of range`, a.ids.length === 11 && ix('longbody_loach') < ix('spined_loach') && a.out[ix('spined_loach')] && !a.out[ix('longbody_loach')] && a.warn && a.score.every(x => /\d\/4/.test(x)), JSON.stringify([a.ids, a.out]));
    ok(`${lang}: every out-of-range species comes after every in-range one`, a.out.lastIndexOf(false) < (a.out.indexOf(true) < 0 ? 99 : a.out.indexOf(true)), JSON.stringify(a.out));
    await tap('sys', 'h'); a = await st();
    ok(`${lang}: switching to the Han system puts the Korean spined loach on top and marks the king loach out of range`, a.ids[0] === 'spined_loach' && a.out[a.ids.indexOf('longbody_loach')] && a.on.filter(x => /^sys/.test(x)).length === 1, JSON.stringify([a.ids, a.on]));
    await grp('cat'); await tap('sys', 'n'); a = await st();
    ok(`${lang}: catfish group, Nakdong: the southern torrent catfish ranks above the torrent catfish`, a.ids.indexOf('south_torrent_catfish') < a.ids.indexOf('torrent_catfish') && a.out[a.ids.indexOf('torrent_catfish')], JSON.stringify(a.ids));
    // clear all answers: usual order, no score
    for (const x of a.on) { const [q, v] = x.split('='); await tap(q, v); } a = await st();
    ok(`${lang}: tapping an answer again clears it; with none left the group shows its usual order without scores`, a.on.length === 0 && a.ids.join() === 'catfish,yellowhead_catfish,korean_bullhead,torrent_catfish,south_torrent_catfish' && a.score.every(x => x === '') && a.out.every(x => !x), JSON.stringify([a.on, a.ids, a.score]));
    // size and barbels
    await grp('bitter'); await tap('size', 'l'); await tap('barb', '0'); a = await st();
    ok(`${lang}: bitterling group, 12 cm or more and no barbels → crucian carp and the big bitterling lead`, ['crucian', 'big_bitterling'].every(x => a.ids.slice(0, 2).includes(x)) && /2\/2/.test(a.score[0]) && /2\/2/.test(a.score[1]) && !/2\/2/.test(a.score[2]) && a.ids.length === 11, JSON.stringify([a.ids.slice(0, 3), a.score.slice(0, 3)]));
    await tap('size', 'l'); await tap('barb', '0');
    // every species has trait data: with one answer per question each group must contain at least one card scoring ≥ 3 and none scoring NaN
    let bad = []; for (const k of ['bitter', 'chub', 'gudgeon', 'sand', 'loach', 'goby', 'cat', 'pred']) { await grp(k); for (const [q, vs] of [['barb', '012'], ['pat', 'sbdn'], ['hab', 'rpw']]) { let any = new Set(); for (const v of vs) { await tap(q, v); const s2 = await st(); s2.ids.forEach((id, i) => { if (s2.n[i] === 1) any.add(id); if (!(s2.n[i] >= 0)) bad.push(id + ':nan'); }); await tap(q, v); } const s3 = await st(); for (const id of s3.ids) if (!any.has(id)) bad.push(id + ':' + q); } }
    ok(`${lang}: every one of the 64 species fits at least one answer of each question`, bad.length === 0, bad.join(','));
    a = await st();
    ok(`${lang}: layout holds, no text is undefined, and nothing was sent anywhere`, a.fit && a.sw && !/undefined|NaN/.test(a.txt) && reqs.length === before, JSON.stringify([a.fit, a.sw, reqs.slice(before)]));
    if (lang === 'ko') { await grp('loach'); await tap('sys', 'n'); await tap('pat', 'b'); await p.evaluate(() => document.getElementById('findListHead').scrollIntoView()); await p.waitForTimeout(500); await p.screenshot({ path: S + '/plants/findq.png' }); }
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findqtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
