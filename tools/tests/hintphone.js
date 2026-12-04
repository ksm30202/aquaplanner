const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); }); const p = await c.newPage();
  await p.goto('file://' + root + '/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __S.hardscapeItems = [{ uid: 'wood', id: 'dw_root', size: 'M', nx: 0.5, ny: 0.9 }, { uid: 'stone', id: 'st_seiryu', size: 'M', nx: 0.52, ny: 0.9 }]; __S.plantItems = []; __S.stockCounts = {}; __S.selectedUid = null; __R(); });
  await p.waitForTimeout(800);
  await p.evaluate(() => document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(700);
  const q = await p.evaluate(() => { __scene(); const cv = document.getElementById('aquariumCanvas'); const r = cv.getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === 'stone'); return { x: r.left + bd.x + bd.w / 2, y: r.top + bd.y + bd.h / 2 }; });
  await p.mouse.click(q.x, q.y); await p.waitForTimeout(400);
  const t = await p.evaluate(() => { const el = document.getElementById('toast'), r = el.getBoundingClientRect(); return { txt: el.textContent.slice(0, 30), l: Math.round(r.left), r: Math.round(r.right), h: Math.round(r.height), top: Math.round(r.top), sel: __S.selectedUid, top2: document.elementFromPoint(180, 400)?.id, hint: (()=>{try{return localStorage.getItem('aq_hint_overlap')}catch(e){return 'x'}})(), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
  console.log(JSON.stringify(q)); console.log(lang, (t.txt.includes('💡') && t.l >= 0 && t.r <= 360 && t.top > 0 && t.top + t.h <= 780 && !t.wide) ? 'PASS' : 'FAIL', JSON.stringify(t));
  if (lang === 'ko') await p.screenshot({ path: root + '/art3/hint_phone.png' }); await c.close(); }
  await b.close(); })();
