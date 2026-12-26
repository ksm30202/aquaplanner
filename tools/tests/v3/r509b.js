process.env.SJ_HOME = 'simple';
// shopping list money: items add up to their group, groups to the total; ticking "owned" takes that item off. node r509b.js <preset...>
const PRS = process.argv.slice(2);
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0;
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  const read = () => p.evaluate(() => {
    const won = (t) => { // "1~3.2만", "4~7천", "8천~1.2만", "약 26~58만 원"
      const m = String(t).replace(/약|원|\s/g, '').split('~'); if (m.length !== 2) return null;
      const unit = x => /만/.test(x) ? 10000 : /천/.test(x) ? 1000 : 0;
      const u1 = unit(m[1]) || 1, u0 = unit(m[0]) || u1;
      const n = x => parseFloat(x.replace(/[^\d.]/g, ''));
      return [n(m[0]) * u0, n(m[1]) * u1];
    };
    const body = document.getElementById('listBody'), groups = [];
    let g = null;
    for (const e of body.querySelector('.buy-list').children) {
      if (e.tagName === 'H4') { g = { title: e.querySelector('span').innerText.trim(), sub: won(e.querySelector('.buy-grp-price')?.innerText || ''), subTxt: e.querySelector('.buy-grp-price')?.innerText || '', items: [] }; groups.push(g); }
      else if (e.classList.contains('buy-row') && g) g.items.push({ nm: e.querySelector('.nm').innerText.trim().slice(0, 20), p: won(e.querySelector('.buy-item-price')?.innerText || ''), pt: e.querySelector('.buy-item-price')?.innerText || '', owned: e.classList.contains('owned') });
    }
    return { total: won(body.querySelector('.buy-budget b').innerText), totalTxt: body.querySelector('.buy-budget b').innerText, label: body.querySelector('.buy-budget span').innerText, prog: body.querySelector('.buy-prog').innerText.replace(/\s+/g, ' ').slice(0, 70), groups };
  });
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  for (const PR of PRS.length ? PRS : ['beginner']) {
    await p.evaluate((PR) => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); try { localStorage.removeItem('aq_buy_owned'); localStorage.removeItem('aq_buy_owned_v2'); } catch (_) {} __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); document.querySelector('[data-list-open]').click(); }, PR); await p.waitForTimeout(500);
    let s = await read(); let msgs = [];
    let gLo = 0, gHi = 0;
    for (const g of s.groups) {
      const priced = g.items.filter(i => i.p);
      if (g.sub) {
        const lo = priced.reduce((a, i) => a + i.p[0], 0), hi = priced.reduce((a, i) => a + i.p[1], 0);
        const tol = 600 * priced.length + 600;   // each figure is shown rounded to 0.1만 / 1천
        if (!near(lo, g.sub[0], tol) || !near(hi, g.sub[1], tol)) msgs.push(`group "${g.title}" says ${g.subTxt} but its items add up to ${Math.round(lo / 1000) / 10}~${Math.round(hi / 1000) / 10}만`);
        gLo += g.sub[0]; gHi += g.sub[1];
      } else if (priced.length) msgs.push(`group "${g.title}" has priced items but no subtotal`);
    }
    if (s.total && (!near(gLo, s.total[0], 10000) || !near(gHi, s.total[1], 10000))) msgs.push(`total says ${s.totalTxt} but the groups add up to ${Math.round(gLo / 10000)}~${Math.round(gHi / 10000)}만`);
    const unpriced = s.groups.flatMap(g => g.sub ? g.items.filter(i => !i.p).map(i => g.title + '/' + i.nm) : []);
    // tick the dearest priced item as owned
    const all = s.groups.flatMap(g => g.items.filter(i => i.p).map(i => ({ ...i, g: g.title })));
    const top = all.sort((a, b) => b.p[1] - a.p[1])[0];
    await p.evaluate((nm) => { const row = [...document.querySelectorAll('#listBody .buy-row')].find(r => r.querySelector('.nm').innerText.trim().slice(0, 20) === nm); row.querySelector('.buy-chk').click(); }, top.nm); await p.waitForTimeout(400);
    const t = await read();
    if (!(t.total && near(s.total[0] - t.total[0], top.p[0], 10000) && near(s.total[1] - t.total[1], top.p[1], 10000))) msgs.push(`owning "${top.nm}" (${top.pt}): total ${s.totalTxt} → ${t.totalTxt}`);
    if (!/1\//.test(t.prog)) msgs.push('progress line does not count the owned item: ' + t.prog);
    for (const m of msgs) { bad++; console.log('BAD', PR, m); }
    console.log(`${PR}: total ${s.totalTxt}; groups ${s.groups.map(g => g.title + ' ' + (g.subTxt || '-')).join(' | ')}; owned "${top.nm}" → ${t.totalTxt} (${t.label})${unpriced.length ? '; unpriced in priced groups: ' + unpriced.slice(0, 4).join(', ') : ''}`);
  }
  console.log('r509b', bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
