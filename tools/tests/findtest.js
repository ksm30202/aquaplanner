// r191: "which fish did I catch?"  node findtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const banner = await p.evaluate(() => { const b = document.getElementById('btnHomeFind'); const r = b.getBoundingClientRect(); return { txt: b.textContent, vis: r.height > 10 && r.right <= innerWidth + 0.5 }; });
    ok(`${lang}: the home screen offers the finder`, banner.vis && /🎣/.test(banner.txt) && !/undefined/.test(banner.txt), banner.txt);
    await p.click('#btnHomeFind'); await p.waitForTimeout(300);
    let a = await p.evaluate(() => { const m = document.getElementById('findModal'); return { open: m.classList.contains('open'), groups: m.querySelectorAll('[data-find-group]').length, cards: m.querySelectorAll('.find-card').length, txt: m.textContent, sw: document.documentElement.scrollWidth <= innerWidth }; });
    ok(`${lang}: it opens with eight shape groups, says it is a comparison aid and that the photo stays on the device`, a.open && a.groups === 8 && a.cards === 0 && { ko: /자동 판별이 아니라.*기기 밖으로 보내지 않아요/, en: /not automatic identification.*never leaves this device/, ja: /自動判定ではなく.*端末の外へ送りません/ }[lang].test(a.txt) && !/undefined/.test(a.txt), '');
    // every group: candidates with a drawing, a telling point, a size and a link; a warning names protected species
    const all = await p.evaluate(async () => { const out = []; const m = document.getElementById('findModal'); for (const k of [...m.querySelectorAll('[data-find-group]')].map(x => x.dataset.findGroup)) { m.querySelector(`[data-find-group="${k}"]`).click(); await new Promise(r => setTimeout(r, 250));
        const cards = [...m.querySelectorAll('.find-card')]; for (const c of cards) { c.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 60)); } await new Promise(r => setTimeout(r, 150)); out.push({ k, n: cards.length, ids: cards.map(c => c.dataset.findId), warn: (m.querySelector('.find-warn') || {}).textContent || '', bad: cards.filter(c => { const key = c.querySelector('.fc-key').textContent, a = c.querySelector('a'), cv = c.querySelector('canvas'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let px = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) px++;
          return key.length < 12 || /undefined/.test(c.textContent) || !/^https:\/\/www\.naturing\.net\/o\/card\?observation_name=%/.test(a.href) || a.target !== '_blank' || !/noopener/.test(a.rel) || px < 400 || !/\d+(\.\d+)?cm/.test(c.textContent); }).map(c => c.dataset.findId), on: m.querySelectorAll('.find-group.on').length, fits: cards.every(c => { const r = c.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5; }) }); } return out; });
    const ids = all.flatMap(x => x.ids);
    ok(`${lang}: the eight groups cover all 64 native fishes, each once`, ids.length === 64 && new Set(ids).size === 64, String(ids.length));
    ok(`${lang}: every candidate has a drawing, a telling point, its size and a link to real photos`, all.every(x => x.n >= 5 && x.bad.length === 0 && x.on === 1 && x.fits), JSON.stringify(all.filter(x => x.bad.length || !x.fits).map(x => [x.k, x.bad])));
    ok(`${lang}: every group warns about protected look-alikes; the predators' group names the invasive bass and bluegill`, all.every(x => x.warn.length > 25) && { ko: /배스.*블루길/, en: /bass.*bluegill/, ja: /バス.*ブルーギル/ }[lang].test(all.find(x => x.k === 'pred').warn) && { ko: /감돌고기/, en: /Pseudopungtungia nigra/, ja: /カムドルコギ/ }[lang].test(all.find(x => x.k === 'gudgeon').warn), '');
    // the visitor's photo is shown and sent nowhere
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAGCAYAAAD68A/GAAAAFklEQVQY02P8z8Dwn4EIwESMolGF1FMIAD2cAQvDO1ZfAAAAAElFTkSuQmCC', 'base64'); fs.writeFileSync(S + '/plants/tiny.png', png);
    const before = reqs.length; await p.setInputFiles('#findFile', S + '/plants/tiny.png'); await p.waitForTimeout(400);
    a = await p.evaluate(() => { const i = document.getElementById('findImg'); return { img: !!i, blob: i ? /^blob:/.test(i.src) : false, w: i ? i.naturalWidth : 0, cards: document.querySelectorAll('#findModal .find-card').length }; });
    ok(`${lang}: my photo is shown above the candidates, from the device itself, with no network request`, a.img && a.blob && a.w === 10 && a.cards >= 5 && reqs.length === before, JSON.stringify([a, reqs.slice(before)]));
    if (lang === 'ko') { await p.evaluate(() => document.querySelector('[data-find-group="chub"]').click()); await p.waitForTimeout(500); await p.screenshot({ path: S + '/plants/find.png' }); }
    await p.click('[data-find-close]'); a = await p.evaluate(() => document.getElementById('findModal').classList.contains('open'));
    ok(`${lang}: it closes`, a === false, '');
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
