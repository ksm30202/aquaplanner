process.env.SJ_HOME = 'simple';
// links from articles into the app, as a first-time visitor in the simple home. node r504l.js <lang>
const [, , LANG = 'ko'] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0;
  const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  for (const q of ['tool=recommend', 'tool=weight', 'tool=calc', 'tool=symptom', 'tool=acclimate', 'preset=starter', 'preset=beginner_shrimp', 'go=fish', 'go=turtle', 'go=native', 'go=find']) {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    await attach(c);
    const p = await c.newPage();
    p.on('pageerror', e => { bad++; console.log('BAD err', q, e.message.slice(0, 200)); });
    await p.goto(base + 'index.html?' + q); await p.waitForTimeout(2300);
    const st = () => p.evaluate(() => {
      const cl = document.body.classList, s = __SJ.state, vis = e => e && e.getClientRects().length > 0;
      const m = [...document.querySelectorAll('.modal-backdrop.open')].pop();
      return { modal: m ? m.id : '', start: cl.contains('sh-start'), ex: __SJ.isExampleTank(), fish: Object.values(s.stockCounts).reduce((a, b) => a + b, 0), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' | ').slice(0, 44), text: m ? m.innerText.replace(/\s+/g, ' ').slice(0, 260) : '', q: location.search };
    });
    const s = await st();
    await p.screenshot({ path: `../t451/l_${q.replace('=', '_')}.png` });
    // a tool that speaks about "the tank" while the only tank is the hidden example
    const aboutTank = /recommend|weight/.test(q) && s.start && s.ex;
    console.log(`${q}: modal=${s.modal} start=${s.start} example=${s.ex} fish=${s.fish} card="${s.card}"${aboutTank ? '  ← speaks of a tank that is out of sight' : ''}`);
    if (/recommend|weight/.test(q)) console.log('     ', s.text.slice(0, 240));
    if (!s.modal && !/preset=/.test(q)) { bad++; console.log('BAD nothing opened for', q); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    const a = await st(); console.log(`      closed → modal=${a.modal} start=${a.start} card="${a.card}" query="${a.q}"`);
    await c.close();
  }
  console.log('r504l', LANG, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
