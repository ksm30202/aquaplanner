// r227: more composition advice read from the layout — main subject hidden by plants, stone group all one size, mirror image, bare front.  node comptiptest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  // build a layout, draw it (so where things stand is known), then read the advice
  const tips = (setup) => p.evaluate((setup) => { __apply('advanced_wildbetta'); __tpl('nature'); __S.substrateId = 'aqua_soil';
    const mk = (pre, id, size, nx, ny, extra) => ({ uid: pre + '_t' + Math.random().toString(36).slice(2, 8), id, size, nx, ny: ny || 0.85, ...(extra || {}) });
    const L = new Function('mk', 'S', 'PL', setup)(mk, __S, __PL); __R(); __scene(); __S.mainTab = 'layout'; __R();
    const f = document.querySelector('.comp-fold'); return f ? [...f.querySelectorAll('[data-comp-tip]')].map(x => [x.dataset.compTip, x.textContent]) : null; }, setup);
  const has = (t, k) => !!t && t.some(x => x[0] === k);
  const mg = await p.evaluate(() => __PL.filter(d => d.zone === 'mg').sort((a, b) => b.h - a.h).map(d => d.id)), fg = await p.evaluate(() => __PL.filter(d => d.zone === 'fg').map(d => d.id));
  // the main subject hidden
  let t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'M', 0.38)]; S.plantItems = [mk('pl', '${mg[0]}', 'L', 0.36), mk('pl', '${mg[0]}', 'L', 0.40), mk('pl', '${mg[1]}', 'L', 0.38)];`);
  ok('plants drawn in front of most of the main stone: the "hidden" advice names the plant', has(t, 'hidden') && /가려요/.test((t.find(x => x[0] === 'hidden') || [])[1] || ''), JSON.stringify(t));
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'M', 0.38)]; S.plantItems = [mk('pl', '${mg[0]}', 'S', 0.8), mk('pl', '${mg[1]}', 'S', 0.86)];`);
  ok('plants off to the side: no "hidden" advice', !has(t, 'hidden'), JSON.stringify(t));
  // stone group of one size
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'M', 0.3), mk('hs', 'st_seiryu', 'M', 0.42), mk('hs', 'st_seiryu', 'M', 0.52)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.7)];`);
  ok('three stones of one size together: the "sizes" advice', has(t, 'sizes'), JSON.stringify(t));
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'L', 0.3), mk('hs', 'st_seiryu', 'M', 0.42), mk('hs', 'st_seiryu', 'S', 0.52)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.7)];`);
  ok('one big stone leading smaller ones: no "sizes" advice', !has(t, 'sizes'), JSON.stringify(t));
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_river', 'M', 0.08), mk('hs', 'st_river', 'M', 0.5), mk('hs', 'st_river', 'M', 0.92)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.7)];`);
  ok('the same stones scattered across the tank (not a group): no "sizes" advice', !has(t, 'sizes'), JSON.stringify(t));
  // mirror image
  t = await tips(`S.hardscapeItems = [mk('hs', 'dw_root', 'M', 0.25), mk('hs', 'dw_root', 'M', 0.75)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.5)];`);
  ok('two equal pieces mirrored about the centre: the "mirror" advice', has(t, 'mirror'), JSON.stringify(t));
  t = await tips(`S.hardscapeItems = [mk('hs', 'dw_root', 'L', 0.3), mk('hs', 'dw_root', 'S', 0.75)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.5)];`);
  ok('one piece clearly bigger: no "mirror" advice', !has(t, 'mirror'), JSON.stringify(t));
  // bare front
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'S', 0.2)]; S.plantItems = [0.12, 0.16, 0.2, 0.24, 0.28].map(x => mk('pl', '${mg[0]}', 'S', x));`);
  ok('five mid plants bunched at one side on soil, no carpet: the "front" advice', has(t, 'front'), JSON.stringify(t));
  t = await tips(`S.hardscapeItems = [mk('hs', 'st_seiryu', 'S', 0.2)]; S.plantItems = [0.12, 0.16, 0.2, 0.24, 0.28].map(x => mk('pl', '${mg[0]}', 'S', x)).concat([mk('pl', '${fg[0]}', 'M', 0.6)]);`);
  ok('…and with a carpet plant added: no "front" advice', !has(t, 'front'), JSON.stringify(t));
  t = await tips(`S.substrateId = 'sand'; S.hardscapeItems = [mk('hs', 'st_seiryu', 'S', 0.2)]; S.plantItems = [0.12, 0.16, 0.2, 0.24, 0.28].map(x => mk('pl', '${mg[0]}', 'S', x));`);
  ok('…not on plain sand (a floor left open on purpose)', !has(t, 'front'), JSON.stringify(t));
  // the shipped presets and style templates are not nagged
  const ready = await p.evaluate(() => { const out = []; for (const t of ['starter', 'beginner', 'beginner_betta', 'intermediate', 'advanced', 'advanced_wildbetta', 'advanced_apisto', 'advanced_monster', 'tpl:iwagumi', 'tpl:nature', 'tpl:dutch', 'tpl:triangle', 'tpl:concave', 'tpl:bonsai', 'tpl:jungle', 'tpl:stream', 'tpl:pond', 'tpl:riffle']) {
    if (t.startsWith('tpl:')) { __apply('advanced_wildbetta'); __tpl(t.slice(4)); } else __apply(t); __R(); __scene(); __S.mainTab = 'layout'; __R();
    const n = document.querySelectorAll('.comp-fold [data-comp-tip]').length; if (n) out.push(t + ':' + n); } return out; });
  ok('the 8 ready-made setups and 10 style templates get no extra advice', !ready.length, JSON.stringify(ready));
  // at most three, and the other languages read right
  t = await tips(`S.hardscapeItems = [mk('hs', 'dw_root', 'M', 0.25), mk('hs', 'dw_root', 'M', 0.75), mk('hs', 'st_seiryu', 'M', 0.22), mk('hs', 'st_seiryu', 'M', 0.3), mk('hs', 'st_seiryu', 'M', 0.36)]; S.plantItems = [mk('pl', '${mg[0]}', 'L', 0.25), mk('pl', '${mg[0]}', 'L', 0.27), mk('pl', '${mg[1]}', 'L', 0.23), mk('pl', '${mg[1]}', 'S', 0.8), mk('pl', '${mg[1]}', 'S', 0.84)];`);
  ok('never more than three extra lines', t && t.length <= 3, JSON.stringify(t && t.map(x => x[0])));
  for (const lang of ['en', 'ja']) { await p.goto('file://' + S + '/site3/index.html?lang=' + lang); await p.waitForTimeout(1200);
    t = await tips(`S.hardscapeItems = [mk('hs', 'dw_root', 'M', 0.25), mk('hs', 'dw_root', 'M', 0.75), mk('hs', 'st_seiryu', 'M', 0.42), mk('hs', 'st_seiryu', 'M', 0.48), mk('hs', 'st_seiryu', 'M', 0.54)]; S.plantItems = [mk('pl', '${fg[0]}', 'M', 0.1)];`);
    const txt = (t || []).map(x => x[1]).join(' ');
    ok(`${lang}: the advice is worded in that language`, (t || []).length >= 2 && !/undefined|NaN|[가-힣]/.test(txt) && (lang === 'en' ? /stones|mirror/.test(txt) : /石|鏡/.test(txt)), txt.slice(0, 200)); }
  ok('no page errors', !errs.length, errs.join(' | '));
  R.forEach(x => console.log(x)); console.log(`comptiptest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
