// r197: with a photo the result comes straight under it; the choices fold away.  node findlayouttest.js $S   (needs photos196 / photos197 made by the other finder tests)
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 384, height: 780 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  await p.click('#btnHomeFind'); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const m = document.getElementById('findModal'), d = document.getElementById('findMore'), a = document.getElementById('findAuto'), ph = m.querySelector('.find-photo'), h = document.getElementById('findListHead'), g = m.querySelector('.find-groups'), im = document.getElementById('findImg');
      const top = (e) => e ? e.getBoundingClientRect().top : null, vis = (e) => !!e && e.checkVisibility() && e.getClientRects().length > 0;
      const lab = m.querySelector('.find-photo label'), lr = lab ? lab.getBoundingClientRect() : null, ir = im ? im.getBoundingClientRect() : null;
      return { more: !!d, open: d ? d.open : null, sum: d ? d.querySelector('summary').textContent : '', pos: getComputedStyle(ph).position, cards: m.querySelectorAll('.find-card').length, head: h ? h.textContent : '', fail: a ? a.classList.contains('fail') : null,
        order: [top(im), top(a), top(h), top(d)], groupsVis: vis(g), chipsVis: vis(m.querySelector('.find-chip[data-find-q]')), btnBelow: lr && ir ? lr.top >= ir.bottom - 1 : null,
        on: [...m.querySelectorAll('.find-chip.on')].map(x => x.dataset.findQ + '=' + x.dataset.findV), sw: document.documentElement.scrollWidth <= innerWidth }; });
  const up = async (f) => { await p.evaluate(() => { const a = document.getElementById('findAuto'); if (a) a.id = 'old'; }); await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250); return st(); };
  let a = await st();
  ok('without a photo the photo button leads and the shape groups and questions are folded under "no photo?"', a.more && a.open === false && /사진이 없나요/.test(a.sum) && a.cards === 0, JSON.stringify(a));
  a = await up(S + '/photos196/long_bars.png');
  ok('with a readable photo: the candidates come straight under the photo and the analysis line, with no numbered step', a.fail === false && a.cards === 12 && a.order[0] < a.order[1] && a.order[1] < a.order[2] && a.order[2] < a.order[3] && !/^3\./.test(a.head) && /64종 가운데/.test(a.head), JSON.stringify([a.order, a.head]));
  ok('…the shape and trait choices are folded away under "not there? look for similar ones"', a.more && a.open === false && !a.groupsVis && !a.chipsVis && /찾는 물고기가 없나요/.test(a.sum), JSON.stringify([a.open, a.sum]));
  ok('…the photo is not pinned while scrolling, and the "another photo" button sits below it', a.pos === 'static' && a.btnBelow === true && a.sw, JSON.stringify([a.pos, a.btnBelow]));
  // scrolling: the photo moves away with the content
  const sc = await p.evaluate(() => { const im = document.getElementById('findImg'); let e = im.parentElement; while (e && !(e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (!e) return null; const t0 = im.getBoundingClientRect().top; e.scrollTop += 400; return [t0, im.getBoundingClientRect().top]; });
  ok('scrolling the finder moves the photo away (it no longer covers the list)', sc && sc[0] - sc[1] > 300, JSON.stringify(sc));
  // opening the fold and answering keeps it open
  await p.evaluate(() => document.querySelector('#findMore summary').click()); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('#findModal [data-find-q="sys"][data-find-v="n"]').click()); await p.waitForTimeout(250); a = await st();
  ok('opening the fold and choosing an answer keeps it open, and the list above re-sorts', a.open === true && a.groupsVis && a.on.includes('sys=n') && a.cards === 12, JSON.stringify([a.open, a.on]));
  await p.evaluate(() => document.querySelector('#findModal [data-find-group="loach"]').click()); await p.waitForTimeout(400); a = await st();
  ok('choosing a shape group inside the fold shows that group above', a.open === true && a.cards === 11 && /미꾸리/.test(a.head), JSON.stringify([a.head, a.cards]));
  // a photo that cannot be read: the choices open by themselves
  await p.evaluate(() => document.querySelector('#findModal [data-find-group="loach"]').click());
  a = await up(S + '/photos196/empty.png');
  ok('a photo that gives nothing opens the choices by itself, headed "look for similar ones yourself"', a.fail === true && a.more && a.open === true && a.groupsVis && /비슷한 종을 직접 찾아보세요/.test(a.sum), JSON.stringify([a.fail, a.open, a.sum]));
  // a new readable photo folds them again
  a = await up(S + '/photos196/deep_plain.png');
  ok('the next readable photo folds them away again', a.fail === false && a.open === false && a.cards > 0, JSON.stringify([a.open, a.cards]));
  // clearing the analysis leaves nothing to show, so the choices open
  await p.evaluate(() => document.querySelector('#findModal [data-find-clear-photo]').click()); await p.waitForTimeout(250); a = await st();
  ok('clearing the analysis opens the choices', a.open === true && a.groupsVis, JSON.stringify([a.open, a.cards]));
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  await up(S + '/photos196/long_bars.png'); await p.screenshot({ path: S + '/plants/findlayout.png' });
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findlayouttest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
