// every request the app makes while moving through its screens: nothing missing, no console errors or warnings. node r542n.js <lang> <simple|full>
const [, , LANG = 'ko', HOME = 'simple'] = process.argv; if (HOME === 'simple') process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch(); const miss = new Set(), cons = new Set(), ext = new Set(); let reqs = 0;
  const report = () => {
    console.log(`r542n ${LANG} ${HOME}: requests ${reqs}, missing ${miss.size}, console ${cons.size}, outside hosts ${ext.size}`);
    [...miss].slice(0, 15).forEach(x => console.log('  404 ' + x)); [...cons].slice(0, 15).forEach(x => console.log('  con ' + x.slice(0, 200))); [...ext].slice(0, 10).forEach(x => console.log('  ext ' + x));
  };
  setTimeout(() => { console.log('TIMEOUT'); report(); process.exit(2); }, 112000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage();
  p.on('response', r => { reqs++; const u = r.url(); if (!u.startsWith('http://sj.test/')) { if (!u.startsWith('data:') && !u.startsWith('blob:')) ext.add(u.split('/').slice(0, 3).join('/')); return; } if (r.status() >= 400) miss.add(r.status() + ' ' + u.replace('http://sj.test', '').slice(0, 120)); });
  p.on('requestfailed', r => { const u = r.url(); if (u.startsWith('http://sj.test/')) miss.add('failed ' + u.replace('http://sj.test', '').slice(0, 120)); else if (!u.startsWith('data:') && !u.startsWith('blob:')) ext.add(u.split('/').slice(0, 3).join('/')); });
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) cons.add(m.type() + ': ' + m.text().slice(0, 180)); });
  p.on('pageerror', e => cons.add('pageerror: ' + e.message.slice(0, 160)));
  const pre = LANG === 'ko' ? '' : LANG + '/';
  await p.goto('http://sj.test/' + pre); await p.waitForTimeout(1500);
  const click = async (sel, wait = 900) => { const ok = await p.evaluate((s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; e.click(); return true; }, sel); if (ok) await p.waitForTimeout(wait); return ok; };
  const closeAll = async () => { await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'))); await p.waitForTimeout(150); };
  for (const s of ['#btnHomeFind', '#btnHomePreset', '#btnHomeList', '#btnHomeTools', '#btnHomeSlots', '#btnHomeShare']) {
    if (await click(s)) {
      const n = await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open [role="tab"]').length);
      for (let i = 0; i < n; i++) { await p.evaluate((i) => document.querySelectorAll('.modal-backdrop.open [role="tab"]')[i]?.click(), i); await p.waitForTimeout(350); }
      await closeAll();
    }
  }
  await p.evaluate(() => { window.__SJ.applySetupPreset('beginner', true); window.__SJ.ownTank?.(); window.__SJ.recalcAndRenderAll(true); }); await p.waitForTimeout(800);
  for (const s of ['#btnOpenFishShop', '#btnShopBack', '#btnOpenLayoutShop', '#btnShopBack', '#btnReport', '#btnTankInfo', '#btnMoreTools', '#btnTimeOpen', '#btnStep24', '#btnStep168', '#btnFeed', '#btnWaterChange', '#btnNatural', '#btnNatural']) { if (await click(s)) await closeAll(); }
  await click('#btnView3D', 6000); await click('#btnLook3D', 2500); await closeAll(); await click('#btnView3D', 800);
  for (const pg of ['guide.html', 'articles.html', 'about.html', 'devlog.html', 'fish-tr_neon.html', 'article-start.html', 'privacy.html', 'terms.html']) {
    const r = await p.goto('http://sj.test/' + pre + pg).catch(() => null); if (!r || r.status() >= 400) miss.add('page ' + pre + pg);
    await p.waitForTimeout(600); await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(500);
  }
  report(); await b.close();
})();
