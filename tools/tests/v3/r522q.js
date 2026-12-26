process.env.SJ_HOME = 'simple';
const [, , LANG = 'en', W = 320, H = 640] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 200)));
 await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
 await p.evaluate(() => { __SJ.applySetupPreset('starter', true); __SJ.ownTank?.(); localStorage.setItem('aq_photo_guide_hide', '1'); });
 await p.setInputFiles('#inpPhoto', '../t451/syn_tank.png'); await p.waitForTimeout(2000);
 await p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]').click()); await p.waitForTimeout(1000);
 console.log('crop:', await p.evaluate(() => { const m = document.getElementById('cropModal'); if (!m || !m.classList.contains('open')) return 'not open'; const bs = [...m.querySelectorAll('button')].filter(e => e.getClientRects().length); const t = bs.map(e => (Object.entries(e.dataset).map(x => x.join('=')).join('+') || e.id) + ':' + e.textContent.trim().slice(0, 14)).join(' | '); const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const cut = bs.filter(e => { const q = e.getBoundingClientRect(); return q.bottom > innerHeight + 1 || q.right > innerWidth + 1; }).map(e => e.textContent.trim().slice(0, 12)); const okb = bs.find(e => /apply|ok|done|confirm|use/i.test(Object.values(e.dataset).join(' ') + e.id)) || bs[bs.length - 1]; okb.click(); return t + ' || cut off: ' + cut.join(',') + ' || box ' + Math.round(br.top) + '-' + Math.round(br.bottom) + ' of ' + innerHeight; })); await p.waitForTimeout(900);
 await p.evaluate(() => document.querySelector('#photoBar [data-photo-act="analyze"]').click()); await p.waitForTimeout(6000);
 const r = await p.evaluate(() => { const s = document.getElementById('paSheet'); const cs = getComputedStyle(s), r = s.getBoundingClientRect(); const btn = [...s.querySelectorAll('[data-photo-act]')].map(e => { const q = e.getBoundingClientRect(); return e.dataset.photoAct + '@' + Math.round(q.top) + '-' + Math.round(q.bottom); }); return { pos: cs.position, ov: cs.overflowY, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, sh: s.scrollHeight, ch: s.clientHeight, btn, bodyLock: getComputedStyle(document.body).overflow, pageH: document.documentElement.scrollHeight }; });
 console.log(JSON.stringify(r));
 // a real finger: scroll inside the sheet (or the page) until the apply button is on screen
 const box = await p.locator('#paSheet').boundingBox();
 const cdp = await c.newCDPSession(p); for (let i = 0; i < 4; i++) { await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + Math.min(120, box.height / 2)), yDistance: -160, speed: 900, gestureSourceType: 'touch' }).catch(e => console.log('gesture', e.message.slice(0, 80))); await p.waitForTimeout(250); }
 console.log('modals open:', await p.evaluate(() => [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id).join(',') + ' sheet scrollTop ' + document.getElementById('paSheet').scrollTop));
 const v = await p.evaluate(() => { const e = document.querySelector('#paSheet [data-photo-act="pa-add"]'); const q = e.getBoundingClientRect(); const top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { y: Math.round(q.top), b: Math.round(q.bottom), vh: innerHeight, hit: top === e || e.contains(top), topEl: top ? (top.id || top.className || top.tagName) : null }; });
 console.log('after scrolling:', JSON.stringify(v)); await p.screenshot({ path: `../t451/ph_reach_${W}.png` });
 console.log(v.hit && v.b <= v.vh ? 'reachable' : 'BAD apply button not reachable by scrolling'); await b.close(); })();
