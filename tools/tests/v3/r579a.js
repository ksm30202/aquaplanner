// trip log left open for days: what date does a new trip get?
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, locale: 'ko', timezoneId: 'Asia/Seoul', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message));
  await p.clock.install({ time: new Date('2026-12-31T21:00:00+09:00') }); await p.goto('http://sj.test/'); await p.clock.runFor(1500);
  const S = await p.evaluate(() => Object.keys(window.__SJ).filter(k => /find/i.test(k)).join()); console.log(S);
  const see = () => p.evaluate(() => ({ today: new Date().toLocaleDateString('sv'), box: document.getElementById('tmDate')?.value, max: document.getElementById('tmDate')?.max }));
  const open = () => p.evaluate(() => { window.__SJ.openFindTab('log'); });
  await open(); await p.clock.runFor(500); console.log('first evening', JSON.stringify(await see()));
  const close = () => p.evaluate(() => { document.querySelectorAll('.modal.open,.open[id*=ind]').forEach(m => (m.querySelector('[id*=Close],[data-close]') || {}).click?.()); });
  await close(); await p.clock.pauseAt(new Date('2027-01-02T10:00:00+09:00')); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.clock.runFor(800);
  console.log('two days on, not reopened', JSON.stringify(await see())); await open(); await p.clock.runFor(500); console.log('two days on, reopened', JSON.stringify(await see())); await b.close(); })();
