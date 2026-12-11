// r168: native-fish setups (third group of the recommended setups), two native style templates, corrected names of 꺽지 / 쏘가리
const { chromium } = require('playwright'); const S = process.argv[2]; const shot = process.argv[3] === 'shot';
const IDS = ['n_pond', 'n_bitterling', 'n_stream', 'n_mandarin'];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) for (const w of [360, 1280]) { const c = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: shot ? 1.5 : 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const t = `${lang} ${w}`;
    await p.evaluate(() => document.querySelector('#exampleBar [data-ex="presets"]').click()); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const bs = [...document.querySelectorAll('.ps-groups [data-preset-group]')]; const cb = document.querySelector('[data-ps-combo]'); const r = cb.getBoundingClientRect();
      return { ids: bs.map(x => x.dataset.presetGroup), fit: cb.scrollWidth <= cb.clientWidth + 1 && r.right <= innerWidth && r.height <= 64, closed: !document.querySelector('.ps-groups').classList.contains('open') && bs.every(x => !x.offsetParent), txt: cb.textContent.trim() }; });
    ok(`${t}: the setup categories are one dropdown (tropical, Korean natives, world natives, biotope, turtles), label uncut, list closed at first`, g.ids.join() === 'fish,native,world,biotope,turtle' && g.fit && g.closed, JSON.stringify(g));
    await p.evaluate(() => document.querySelector('[data-preset-group="native"]').click()); await p.waitForTimeout(500);
    const cards = await p.evaluate(() => ({ ids: [...document.querySelectorAll('[data-preset-apply]')].map(x => x.dataset.presetApply), titles: [...document.querySelectorAll('.ps-title')].map(x => x.textContent), legal: (document.querySelector('.ps-legal') || {}).textContent || '', link: (document.querySelector('.ps-legal a') || {}).getAttribute?.('href'), levels: !!document.querySelector('.ps-levels'), undef: /undefined|NaN/.test(document.getElementById('presetBody').textContent), thumbs: document.querySelectorAll('.ps-thumbs canvas').length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    ok(`${t}: the native group lists its four setups with a note about protected fish`, cards.ids.join() === IDS.join() && cards.legal.length > 30 && /article-native\.html$/.test(cards.link || '') && !cards.undef && cards.thumbs >= 20 && cards.sw <= cards.cw, JSON.stringify([cards.ids, cards.link, cards.thumbs]));
    if (shot && lang === 'ko') await p.screenshot({ path: `${S}/art3/native_modal_${w}.png` });
    if (w === 1280) for (const id of IDS) {
      await p.evaluate((id) => { const bt = document.querySelector(`[data-preset-apply="${id}"]`); if (bt) bt.click(); else __apply(id, true); }, id); await p.waitForTimeout(shot && lang === 'ko' ? 3000 : 500);
      const r = await p.evaluate(() => { const c = __S.computed; const d = (c.diagnostics || []).filter(x => x.level === 'bad' || x.level === 'warn').map(x => x.level + ': ' + String(x.text).slice(0, 90)); const sp = (id) => __SP.find(x => x.id === id);
        const temps = Object.keys(__S.stockCounts).map(id => sp(id).temp); const lo = Math.max(...temps.map(x => x[0])), hi = Math.min(...temps.map(x => x[1]));
        return { open: document.getElementById('presetModal').classList.contains('open'), stock: __S.stockCounts, pct: c.stockingPct, adult: c.stockingPctAdult, d, lo, hi, temp: c.waterTemp ?? c.tempC ?? c.temp, known: Object.keys(__S.stockCounts).every(id => !!sp(id)), hs: __S.hardscapeItems.length, pl: __S.plantItems.length, example: !document.getElementById('exampleBar').hidden }; });
      ok(`${lang} ${id}: applies with its animals, stones and plants, and closes the list`, !r.open && r.known && r.hs >= 3 && r.pl >= 3 && Object.keys(r.stock).length >= 1, JSON.stringify(r.stock));
      ok(`${lang} ${id}: not overstocked even when the fish are grown (≤ 90%)`, r.adult > 0 && r.adult <= 90, `${r.pct}% now, ${r.adult}% grown`);
      ok(`${lang} ${id}: the animals share a temperature range`, r.lo < r.hi, `${r.lo}–${r.hi}`);
      ok(`${lang} ${id}: the health check raises no warning`, r.d.length === 0, JSON.stringify(r.d));
      if (shot && lang === 'ko') { const q = await p.evaluate(() => { const cv = document.querySelector('#tankCanvas, canvas'); const x = (cv.closest('.stage, .tank-stage, .canvas-wrap') || cv).getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
        await p.screenshot({ path: `${S}/art3/native_${id}.png`, clip: { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.min(1280, q.w), height: Math.min(840, q.h) } }); }
      await p.evaluate(() => { presetGroupSet = 0; }).catch(() => {}); await p.evaluate(() => { __apply('starter', true); __R(); const e = document.querySelector('#exampleBar [data-ex="presets"]'); if (e && !document.getElementById('exampleBar').hidden) e.click(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { const m = document.getElementById('presetModal'); if (!m.classList.contains('open')) return; const n = document.querySelector('[data-preset-group="native"]'); if (n) n.click(); }); await p.waitForTimeout(300); }
    ok(`${t}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  // names
  const c = await b.newContext(); const p = await c.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const nm = await p.evaluate(() => ['kr_mandarin', 'kr_ssogari'].map(id => __SP.find(x => x.id === id).name));
  ok('꺽지 is the Korean aucha perch (コウライオヤニラミ), 쏘가리 the golden mandarin fish (コウライケツギョ)', nm[0].en === 'Korean Aucha Perch' && nm[0].ja === 'コウライオヤニラミ' && nm[1].en === 'Golden Mandarin Fish' && nm[1].ja === 'コウライケツギョ', JSON.stringify(nm));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`nativetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
