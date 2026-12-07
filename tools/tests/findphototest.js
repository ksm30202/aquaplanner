// r196: an uploaded photo is analysed on the device.  node findphototest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos196'; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: 390, height: 820 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  // made-up "photos": a fish-shaped blob on a plain or two-coloured background, with a known proportion and pattern
  const make = async (name, o) => { const url = await p.evaluate((o) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const x = cv.getContext('2d');
      x.fillStyle = o.bg || '#e9e4d8'; x.fillRect(0, 0, 640, 480); if (o.bg2) { x.fillStyle = o.bg2; x.fillRect(0, 300, 640, 180); }
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const im = x.getImageData(0, 0, 640, 480); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * 14; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
      if (o.none) return cv.toDataURL('image/png');
      const L = 420, D = L / o.ratio; x.save(); x.translate(320, 230); x.rotate((o.rot || 0) * Math.PI / 180);
      x.beginPath(); x.ellipse(0, 0, L / 2, D / 2, 0, 0, Math.PI * 2); x.clip();
      const g = x.createLinearGradient(0, -D / 2, 0, D / 2); g.addColorStop(0, o.back || '#6b6a4a'); g.addColorStop(1, o.belly || '#a9a98a'); x.fillStyle = g; x.fillRect(-L, -D, 2 * L, 2 * D);
      x.fillStyle = 'rgba(20, 18, 12, 0.85)';
      if (o.pat === 'b') for (let i = -5; i <= 5; i++) x.fillRect(i * L * 0.085 - L * 0.018, -D, L * 0.036, 2 * D);
      if (o.pat === 's') x.fillRect(-L, -D * 0.09, 2 * L, D * 0.18);
      if (o.pat === 'd') for (let i = 0; i < 46; i++) { x.beginPath(); x.arc((rnd() - 0.5) * L * 0.9, (rnd() - 0.5) * D * 0.8, D * 0.07, 0, Math.PI * 2); x.fill(); }
      x.restore(); return cv.toDataURL('image/png'); }, o);
    const f = `${dir}/${name}.png`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
  await p.click('#btnHomeFind'); await p.waitForTimeout(300);
  const before = reqs.length;
  const up = async (f) => { await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250);
    return p.evaluate(() => { const m = document.getElementById('findModal'), a = document.getElementById('findAuto'), cards = [...m.querySelectorAll('.find-card')];
      return { auto: a ? a.textContent : null, fail: a ? a.classList.contains('fail') : null, ratio: a ? +((a.textContent.match(/약 ([\d.]+)배/) || [])[1] || 0) : 0, on: [...m.querySelectorAll('.find-chip.on')].map(x => x.dataset.findQ + '=' + x.dataset.findV),
        ids: cards.map(x => x.dataset.findId.replace('kr_', '')), score: cards.map(x => (x.querySelector('.find-score') || {}).textContent || ''), clear: !!m.querySelector('[data-find-clear-photo]'), sw: document.documentElement.scrollWidth <= innerWidth }; }); };
  const G = { loach: ['loach', 'muddy_loach', 'eight_barbel_loach', 'mud_minnow', 'oil_shiner', 'spotline_loach', 'spined_loach', 'south_loach', 'longbody_loach', 'koreocobitis', 'niwaella'],
    bitter: ['bitterling', 'korean_bitterling', 'rosy_bitterling', 'lanceolate_bitterling', 'striped_shiner', 'sword_bitterling', 'nakdong_bitterling', 'rhombic_bitterling', 'big_bitterling', 'spiny_bitterling', 'crucian'] };
  // A: long, barred, on a pale tray
  let a = await up(await make('long_bars', { ratio: 8, pat: 'b' }));
  ok('a long barred fish on a pale tray: proportion read within 15%, pattern read as bars', a.auto && !a.fail && Math.abs(a.ratio - 8) < 1.2 && a.on.includes('pat=b'), JSON.stringify([a.auto, a.on]));
  ok('…and the best fits are loaches (top three all from the loach group), with no shape group chosen', a.ids.length === 12 && a.ids.slice(0, 3).every(x => G.loach.includes(x)) && /2\/2/.test(a.score[0]), JSON.stringify([a.ids.slice(0, 5), a.score.slice(0, 3)]));
  // B: deep, plain, held in a hand (two background colours)
  a = await up(await make('deep_plain', { ratio: 2.7, pat: 'n', bg: '#d8b79a', bg2: '#5d7f8a', back: '#8d968a', belly: '#c9cfc6' }));
  ok('a deep plain fish over a two-coloured background: proportion and "plain" are read', a.auto && !a.fail && Math.abs(a.ratio - 2.7) < 0.5 && a.on.includes('pat=n'), JSON.stringify([a.auto, a.on]));
  ok('…and bitterlings or the crucian lead', a.ids.slice(0, 3).every(x => G.bitter.includes(x)), JSON.stringify(a.ids.slice(0, 5)));
  // C / D: stripe and dots; a tilted fish
  a = await up(await make('stripe', { ratio: 4.4, pat: 's', rot: 25 }));
  ok('a fish with a stripe from head to tail, photographed at an angle: stripe and proportion are read', !a.fail && a.on.includes('pat=s') && Math.abs(a.ratio - 4.4) < 0.8, JSON.stringify([a.auto, a.on]));
  a = await up(await make('dots', { ratio: 5, pat: 'd', bg: '#f4f4f0' }));
  ok('a spotted fish: dots are read', !a.fail && a.on.includes('pat=d') && Math.abs(a.ratio - 5) < 0.9, JSON.stringify([a.auto, a.on]));
  // the visitor's own answer wins over the photo; clearing the analysis removes what it filled in
  await p.evaluate(() => document.querySelector('#findModal [data-find-q="pat"][data-find-v="n"]').click()); await p.waitForTimeout(150);
  a = await up(await make('long_bars2', { ratio: 7.5, pat: 'b', bg: '#dfe6e2' }));
  ok('an answer the visitor chose is not overwritten by the next photo', a.on.includes('pat=n') && !a.on.includes('pat=b') && !a.fail, JSON.stringify(a.on));
  await p.evaluate(() => document.querySelector('#findModal [data-find-q="pat"][data-find-v="n"]').click()); await p.waitForTimeout(150);
  a = await up(await make('long_bars3', { ratio: 7.5, pat: 'b', bg: '#e6dfe2' }));
  await p.evaluate(() => document.querySelector('#findModal [data-find-clear-photo]').click()); await p.waitForTimeout(200);
  const cl = await p.evaluate(() => { const m = document.getElementById('findModal'); return { on: m.querySelectorAll('.find-chip.on').length, cards: m.querySelectorAll('.find-card').length, clear: !!m.querySelector('[data-find-clear-photo]'), img: !!document.getElementById('findImg') }; });
  ok('"clear analysis" removes the proportion and the pattern it filled in, and keeps the photo', a.on.includes('pat=b') && a.clear && cl.on === 0 && cl.cards === 0 && !cl.clear && cl.img, JSON.stringify([a.on, cl]));
  // a photo with no fish
  a = await up(await make('empty', { none: true }));
  ok('a photo with nothing to pick out says so, suggests a plain background, and fills in nothing', a.fail === true && /배경이 단순한/.test(a.auto) && a.on.length === 0 && a.ids.length === 0, JSON.stringify([a.auto, a.on]));
  // the site's own drawings as photos: each species' proportion matches itself
  const self = []; for (const id of ['kr_niwaella', 'kr_bitterling', 'kr_pale_chub', 'kr_catfish', 'kr_sand_loach', 'kr_mandarin']) { const r = await up(`${S}/sitec/site3/img/${id}.jpg`); self.push([id, r.fail, r.ratio, r.ids.indexOf(id.replace('kr_', '')), r.on.join()]); }
  ok('the site\'s own drawings used as photos (a graded background) are all picked out; the loach reads far longer than the bitterling', self.every(x => x[1] === false && x[2] > 1.5) && self[0][2] > self[1][2] * 2.5, JSON.stringify(self));
  // "in my tank?" opens the species' detail
  await p.evaluate(() => document.querySelector('#findModal [data-find-try]').click()); await p.waitForTimeout(400);
  const tr = await p.evaluate(() => ({ find: document.getElementById('findModal').classList.contains('open'), detail: document.getElementById('detailModal').classList.contains('open'), txt: document.getElementById('detailModal').textContent.length }));
  ok('"in my tank?" on a candidate closes the finder and opens that fish\'s detail', !tr.find && tr.detail && tr.txt > 100, JSON.stringify(tr));
  await p.evaluate(() => { document.getElementById('detailModal').classList.remove('open'); }); await p.click('#btnHomeFind'); await p.waitForTimeout(300);
  ok('nothing is sent anywhere, the layout holds, no page errors', reqs.length === before && a.sw && errs.length === 0, JSON.stringify([reqs.slice(before), errs]).slice(0, 300));
  await up(`${dir}/long_bars.png`); await p.screenshot({ path: S + '/plants/findphoto.png' });
  // en / ja wording
  for (const lang of ['en', 'ja']) { const q = await c.newPage(); await q.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await q.waitForTimeout(1200); await q.click('#btnHomeFind'); await q.setInputFiles('#findFile', `${dir}/long_bars.png`); await q.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await q.waitForTimeout(250);
    const t = await q.evaluate(() => (document.getElementById('findAuto') || {}).textContent || ''); ok(`${lang}: the analysis line is worded in that language`, { en: /Photo analysis \(estimate\).*times as long as deep.*Bars/, ja: /写真の自動分析（推定）.*体長が体高の約.*横帯/ }[lang].test(t) && !/undefined|NaN/.test(t), t.slice(0, 160)); await q.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findphototest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
