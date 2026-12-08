// r207: each candidate shows which answers fit and which do not; body colour is read from the photo.  node findwhytest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos207'; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: 390, height: 820 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const make = async (name, o) => { const url = await p.evaluate((o) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const x = cv.getContext('2d');
      x.fillStyle = o.bg || '#e9e4d8'; x.fillRect(0, 0, 640, 480);
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const im = x.getImageData(0, 0, 640, 480); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * 14; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
      const L = 420, D = L / o.ratio; x.save(); x.translate(320, 230); x.rotate((o.rot || 0) * Math.PI / 180);
      x.beginPath(); x.ellipse(0, 0, L / 2, D / 2, 0, 0, Math.PI * 2); x.clip(); x.fillStyle = o.body; x.fillRect(-L, -D, 2 * L, 2 * D); x.restore(); return cv.toDataURL('image/png'); }, o);
    const f = `${dir}/${name}.png`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
  const read = () => p.evaluate(() => { const m = document.getElementById('findModal'), a = document.getElementById('findAuto'), cards = [...m.querySelectorAll('.find-card')];
    return { auto: a ? a.textContent : '', on: [...m.querySelectorAll('.find-chip.on')].map(x => x.dataset.findQ + '=' + x.dataset.findV),
      cards: cards.map(x => ({ id: x.dataset.findId, n: +x.dataset.findN, score: (x.querySelector('.find-score') || {}).textContent || '', why: [...x.querySelectorAll('.fc-why span')].map(s => s.dataset.why + (s.classList.contains('ok') ? '+' : '-')), txt: [...x.querySelectorAll('.fc-why span')].map(s => s.textContent) })),
      sw: document.documentElement.scrollWidth <= innerWidth, over: cards.some(x => { const w = x.querySelector('.fc-why'); return w && w.getBoundingClientRect().right > x.getBoundingClientRect().right + 1; }) }; });
  const up = async (f) => { await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300); return read(); };
  await p.click('#btnHomeFind'); await p.waitForTimeout(300);

  // 1. no answers: no reasons row
  await p.evaluate(() => { document.getElementById('findMore').open = true; }); await p.click('[data-find-group]'); await p.waitForTimeout(200);
  let r = await read();
  ok('no answers → no reason chips', r.cards.length > 0 && r.cards.every(x => !x.why.length));
  // 2. answers by hand: each card lists every answered item, ticks add up to the score
  await p.click('[data-find-q="barb"][data-find-v="0"]'); await p.click('[data-find-q="sys"][data-find-v="n"]'); await p.waitForTimeout(200);
  r = await read();
  ok('answered items shown on every card', r.cards.every(x => x.why.length === 2 && x.why.some(w => w.startsWith('barb')) && x.why.some(w => w.startsWith('sys'))), JSON.stringify(r.cards[0]));
  ok('ticks add up to the score', r.cards.every(x => x.why.filter(w => w.endsWith('+')).length === x.n && x.score.includes(`${x.n}/2`)));
  ok('a miss is shown as a miss', r.cards.some(x => x.why.includes('sys-')) && r.cards.some(x => x.why.includes('barb+')));
  ok('labels are words, with ✓ / ✗', r.cards[0].txt.every(t => /^[✓✗] \S/.test(t)), r.cards[0].txt.join('|'));
  ok('no sideways scroll, chips stay in the card', r.sw && !r.over);
  await p.click('[data-find-q="barb"][data-find-v="0"]'); await p.click('[data-find-q="sys"][data-find-v="n"]'); await p.waitForTimeout(150);

  // 3. body colour question by hand
  await p.click('[data-find-q="col"][data-find-v="s"]'); await p.waitForTimeout(200); r = await read();
  const tones = await p.evaluate(() => { const o = {}; __FG.flatMap(g => g.ids).forEach(id => { o[id] = __fsc(id, { col: 's' }).n + '' + __fsc(id, { col: 'y' }).n + __fsc(id, { col: 'k' }).n; }); return o; });
  ok('silvery fits pale chub, not the dark sleeper', tones.kr_pale_chub[0] === '1' && tones.kr_dark_sleeper[0] === '0', tones.kr_pale_chub + ' ' + tones.kr_dark_sleeper);
  ok('yellow-brown fits the yellowhead catfish, not the pale chub', tones.kr_yellowhead_catfish[1] === '1' && tones.kr_pale_chub[1] === '0');
  ok('dark fits the catfish and snakehead, not the medaka', tones.kr_catfish[2] === '1' && tones.kr_snakehead[2] === '1' && tones.kr_medaka[2] === '0');
  const vals = Object.values(tones), cnt = (i) => vals.filter(v => v[i] === '1').length;
  ok('each colour keeps some species and drops some', [0, 1, 2].every(i => cnt(i) >= 12 && cnt(i) <= 52), [cnt(0), cnt(1), cnt(2)].join('/') + ' of ' + vals.length);
  ok('every species fits at least one colour', vals.every(v => v !== '000'));
  await p.click('[data-find-q="col"][data-find-v="s"]'); await p.waitForTimeout(150);

  // 4. colour read from the photo
  r = await up(await make('silver', { ratio: 4, body: '#c9ccd0' }));
  ok('pale grey fish → silvery chosen', r.on.includes('col=s') && /몸 색: 은빛/.test(r.auto), r.on.join(',') + ' | ' + r.auto.slice(0, 90));
  ok('photo cards show shape and colour reasons', r.cards.length && r.cards.every(x => x.why.some(w => w.startsWith('ratio')) && x.why.some(w => w.startsWith('col'))), JSON.stringify(r.cards[0] && r.cards[0].why));
  r = await up(await make('brown', { ratio: 4, body: '#b08a3c' }));
  ok('yellow-brown fish → yellowish chosen', r.on.includes('col=y') && !r.on.includes('col=s'), r.on.join(','));
  r = await up(await make('dark', { ratio: 4, body: '#3c3a34' }));
  ok('dark fish → dark chosen', r.on.includes('col=k'), r.on.join(','));
  r = await up(await make('mid', { ratio: 4, body: '#a59a82' }));
  ok('in-between colour → nothing chosen', !r.on.some(x => x.startsWith('col=')), r.on.join(','));
  r = await up(await make('brownrot', { ratio: 4, body: '#b08a3c', rot: 30 }));
  ok('slanted fish: colour still read', r.on.includes('col=y'), r.on.join(','));
  // 5. an answer by hand is kept over the reading; clearing works
  await p.evaluate(() => { document.getElementById('findMore').open = true; }); await p.click('[data-find-q="col"][data-find-v="k"]'); await p.waitForTimeout(200);
  r = await up(await make('silver2', { ratio: 4.2, body: '#c9ccd0' }));
  ok('own colour answer survives a new photo', r.on.includes('col=k') && !r.on.includes('col=s'), r.on.join(','));
  await p.evaluate(() => { document.getElementById('findMore').open = true; }); await p.click('[data-find-q="col"][data-find-v="k"]'); await p.waitForTimeout(200); r = await read();
  ok('tapping again clears the colour', !r.on.some(x => x.startsWith('col=')) && r.cards.every(x => !x.why.some(w => w.startsWith('col'))));
  // 6. languages
  for (const [lg, word] of [['en', 'Shape'], ['ja', '体形']]) { await p.goto('file://' + S + `/sitec/site3/index.html?lang=${lg}`); await p.waitForTimeout(1200); await p.click('#btnHomeFind'); await p.waitForTimeout(300);
    r = await up(`${dir}/brown.png`); ok(`${lg}: reasons in that language`, r.cards.length && r.cards[0].txt.some(t => t.includes(word)), r.cards[0] && r.cards[0].txt.join('|')); }
  ok('no page errors', !errs.length, errs.join(' | '));
  console.log(R.join('\n')); console.log(`\nfindwhytest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`);
  await b.close(); })();
