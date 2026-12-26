process.env.SJ_HOME = 'simple';
// the future preview against the same time really spent. node r500p.js <days 7|30> <preset...>
const [, , DAYS = '30', ...PRS] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 200)));
  const wt = m => p.waitForTimeout(m);
  await p.goto('http://sj.test/'); await wt(1500);
  const lines = () => p.evaluate(() => (document.querySelector('#previewBar .pv-sum')?.innerText || '').split('\n').map(x => x.trim().slice(0, 90)).filter(Boolean));
  for (const PR of PRS.length ? PRS : ['beginner']) {
    await p.evaluate((PR) => { const S = __SJ, s = S.state; S.applySetupPreset(PR, true); S.ownTank?.(); s.breeding = false; S.recalcAndRenderAll(true); S.openCarePanel('previewBar'); }, PR); await wt(400);
    await p.evaluate((d) => document.querySelector(`#previewBar [data-pv-days="${d}"]`).click(), DAYS); await wt(500);
    const fore = await lines();
    await p.evaluate(() => { document.querySelector('#previewBar [data-pv-days="0"]').click(); __SJ.openCarePanel('timeBar'); }); await wt(300);
    const n7 = Math.floor(+DAYS / 7), n1 = +DAYS % 7;
    for (let i = 0; i < n7; i++) { await p.evaluate(() => document.getElementById('btnStep168').click()); await wt(1500); }
    for (let i = 0; i < n1; i++) { await p.evaluate(() => document.getElementById('btnStep24').click()); await wt(500); }
    await p.evaluate(() => __SJ.openCarePanel('previewBar')); await wt(500);
    const real = await lines();
    const day = await p.evaluate(() => Math.floor(__SJ.state.simDay));
    console.log(`== ${PR}: +${DAYS} days (day ${day})`);
    const num = s => (s.match(/\d+/g) || []).map(Number);
    const n = Math.max(fore.length, real.length);
    for (let i = 0; i < n; i++) {
      const f = fore[i] || '(none)', r = real[i] || '(none)';
      const fk = f.slice(0, 2), same = f === r;
      let note = '';
      if (/^🐟/u.test(f)) { const a = num(f), bb = num(r); note = a[1] != null && bb[0] != null && Math.abs(a[1] - bb[0]) > 3 ? `  ← forecast ${a[1]}%, really ${bb[0]}%` : ''; }
      else if (!same) { const a = num(f), bb = num(r); note = a.length && bb.length && Math.abs(a[0] - bb[0]) > Math.max(3, a[0] * 0.08) ? `  ← differs` : (f.slice(0, 2) !== r.slice(0, 2) ? '  ← differs' : ''); }
      console.log(`   preview: ${f}\n   really : ${r}${note}`);
    }
  }
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
