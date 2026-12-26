// preview switch: plain visit = old home untouched; ?home=new = new home (kept); ?home=old = back
process.env.SJ_HOME = 'asis';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message); }); const ok = (n, v, x = '') => { if (!v) { bad++; console.log('BAD', n, x); } else console.log('  ok', n, x); };
 const st = () => p.evaluate(() => ({ sh: document.body.classList.contains('sh-on'), start: document.body.classList.contains('sh-start'), card: !document.getElementById('simpleCard').hidden, back: !!document.getElementById('btnSimpleHome').offsetParent, ex: !document.getElementById('exampleBar').hidden, tank: !!document.querySelector('.canvas-shell canvas').offsetParent, key: localStorage.getItem('aq_home'), tools: !!document.getElementById('btnMoreTools').offsetParent }));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1800); let s = await st(); ok('plain visit: old home, no trace of the new one', !s.sh && !s.card && !s.back && s.ex && s.tank && s.tools && s.key === null, JSON.stringify(s));
 await p.goto('http://sj.test/?home=new'); await p.waitForTimeout(1800); s = await st(); ok('?home=new: start screen', s.sh && s.start && s.card && !s.tank && s.key === 'simple', JSON.stringify(s));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1800); s = await st(); ok('kept on the next plain visit', s.sh && s.card, JSON.stringify(s));
 await p.click('[data-sh="lv3"]'); await p.waitForTimeout(900); s = await st(); ok('advanced → full home, with the way back shown', !s.sh && s.tools && s.back, JSON.stringify(s));
 await p.goto('http://sj.test/?home=old'); await p.waitForTimeout(1800); s = await st(); ok('?home=old: as before, button gone', !s.sh && !s.back && s.key === null, JSON.stringify(s));
 console.log('r476p', bad, 'bad'); await b.close(); })();
