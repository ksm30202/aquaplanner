process.env.SJ_HOME = 'simple';
// entry links with good, odd and hostile values: the page must come up usable, with no error and no junk on screen. node r530e.js <lang> <part> <parts>
const [, , LANG = 'ko', PART = 0, PARTS = 1] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  let bad = 0; const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const cases = [
    ['?fish=tr_neon', 'detail'], ['?fish=kr_shiri', 'detail'], ['?fish=nope', 'home'], ['?fish=', 'home'], ['?fish=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E', 'home'], ['?fish=__proto__', 'home'], ['?fish=constructor', 'home'], ['?fish=tr_neon&fish=kr_shiri', 'any'],
    ['?plant=pl_anubias', 'any'], ['?plant=nope', 'home'],
    ['?preset=beginner', 'tank'], ['?preset=t_beginner', 'tank'], ['?preset=nope', 'home'], ['?preset=__proto__', 'home'], ['?preset=toString', 'home'], ['?preset=', 'home'],
    ['?tool=recommend', 'tools'], ['?tool=weight', 'tools'], ['?tool=calc', 'tools'], ['?tool=acclimate', 'tools'], ['?tool=symptom', 'tools'], ['?tool=nope', 'any'], ['?tool=__proto__', 'any'], ['?tool=', 'home'],
    ['?go=find', 'any'], ['?go=care', 'any'], ['?go=slots', 'any'], ['?go=nope', 'home'], ['?go=__proto__', 'home'], ['?go=%22%3E%3Cscript%3Ealert(1)%3C/script%3E', 'home'],
    ['?home=simple', 'home'], ['?home=full', 'any'], ['?home=nope', 'home'], ['?lang=en', 'any'], ['?utm_source=threads&utm_medium=social', 'home'], ['?fbclid=abc123', 'home'],
    ['#s=', 'home'], ['#s=garbage', 'home'], ['#s=%7B%22a%22%3A1%7D', 'home'], ['#s=' + 'A'.repeat(20000), 'home'], ['#nope', 'home'], ['#s=eyJ0IjoiPHNjcmlwdD4ifQ', 'home'],
    ['?fish=tr_neon#s=garbage', 'any'], ['?preset=beginner&tool=weight', 'any'], ['?preset=beginner&fish=tr_neon', 'any'], ['?real=1', 'any'], ['?c=1&x=%00%ff', 'home']
  ].filter((x, i) => i % +PARTS === +PART);
  for (const [q, want] of cases) {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
    const p = await c.newPage(); const errs = []; let dialog = ''; p.on('pageerror', e => errs.push(e.message.slice(0, 160))); p.on('dialog', d => { dialog = d.message(); d.dismiss().catch(() => {}); });
    let st; try { await p.goto(base + q); await p.waitForTimeout(1900); st = await p.evaluate(() => { const open = [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id); const vis = document.body.innerText; const card = document.getElementById('simpleCard'); const tap = [...document.querySelectorAll('#simpleCard button, #simpleCard a')].filter(e => e.getClientRects().length).length; return { open, body: document.body.className.split(' ').filter(x => /^(sh-|in-shop|v3-open|modal)/.test(x)).join(' '), junk: (vis.match(/NaN|undefined|\[object|<script|<img|onerror/g) || []).join(','), tap, empty: __SJ.isTankEmpty?.(), ex: __SJ.isExampleTank?.(), url: location.search + location.hash.slice(0, 30), sp: Object.keys(__SJ.state.stockCounts || {}).length, toast: [...document.querySelectorAll('.toast')].map(e => e.textContent).join('|').slice(0, 70), len: vis.length }; }); } catch (e) { st = { fail: e.message.slice(0, 120) }; }
    const why = [];
    if (st.fail) why.push('load failed ' + st.fail); else {
      if (errs.length) why.push('error ' + errs[0]); if (dialog) why.push('dialog ' + dialog); if (st.junk) why.push('junk ' + st.junk); if (st.len < 200) why.push('blank page');
      if (want === 'detail' && !st.open.includes('detailModal')) why.push('detail not open ' + st.open.join()); if (want === 'tools' && !st.open.includes('toolsModal')) why.push('tools not open ' + st.open.join());
      if (want === 'home' && st.open.length) why.push('a sheet opened: ' + st.open.join()); if (want === 'home' && !st.tap) why.push('home card has nothing to tap'); if (want === 'tank' && !st.sp) why.push('preset not applied');
      // every sheet that opened can be closed and the home is usable after
      if (st.open.length) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); const left = await p.evaluate(() => { let n = 0; for (let i = 0; i < 4 && document.querySelector('.modal-backdrop.open'); i++) { const m = document.querySelector('.modal-backdrop.open'); const x = m.querySelector('[data-tools-close], .modal-close, [aria-label="Close"], [aria-label="닫기"], [aria-label="閉じる"]'); if (x) x.click(); else m.click(); n++; } return [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id).join(); }); if (left) why.push('cannot close ' + left); }
    }
    if (why.length) { bad++; console.log('BAD', q.slice(0, 60), '→', why.join(' ; ').slice(0, 260), '|', JSON.stringify(st).slice(0, 200)); }
    await c.close();
  }
  console.log('r530e', LANG, PART + '/' + PARTS, 'cases', cases.length, 'bad', bad);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
