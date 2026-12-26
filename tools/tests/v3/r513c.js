process.env.SJ_HOME = 'simple';
// custom tank size typed by hand on a furnished tank: extremes, decimals, junk; then the tank after a language change. node r513c.js <lang> <preset>
const [, , LANG = 'ko', PR = 'beginner'] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 600)); } else console.log('  ok', nm, String(x).slice(0, 160)); };
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  await p.goto(base); await wt(1500);
  await p.evaluate((PR) => { __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); __SJ.openShop('edit', 'tank'); }, PR); await wt(600);
  const hasCustom = await p.evaluate(() => { const e = document.querySelector('#tabContent [data-tank-group="custom"]'); const sg = document.getElementById('selTankGroup'); if (!e && sg) { sg.value = 'custom'; sg.dispatchEvent(new Event('change', { bubbles: true })); return 'selTankGroup'; } if (e) { e.click(); return 'btn'; } const sel = [...document.querySelectorAll('#tabContent select')].find(s => [...s.options].some(o => o.value === 'custom')); if (sel) { sel.value = 'custom'; sel.dispatchEvent(new Event('change', { bubbles: true })); return 'sel'; } return [...document.querySelectorAll('#tabContent button')].slice(0, 14).map(b => Object.keys(b.dataset).join('+') + ':' + b.textContent.trim().slice(0, 10)).join(' | '); }); await wt(500);
  await p.selectOption('#selTankGroup', 'custom').catch(() => {}); await wt(600);
  ok('custom size can be chosen in the tank tab', await p.evaluate(() => !!document.getElementById('inpCustomW')), hasCustom);
  const look = () => p.evaluate(() => {
    const S = __SJ, s = S.state, c = s.computed, d = S.getTankDims();
    const nan = Object.entries(c).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k);
    const junk = [...document.querySelectorAll('#tabContent, #simpleCard, #statusBar, .tank-actions, #shopBar')].map(e => e.innerText).join(' ').match(/NaN|undefined|Infinity|null(?![a-z])/g) || [];
    const offs = [...s.plantItems, ...s.hardscapeItems].filter(i => !(i.nx >= 0 && i.nx <= 1) || (i.ny != null && !(i.ny >= -0.2 && i.ny <= 1.2))).length;
    const t = document.getElementById('toast');
    return { dims: [d.w, d.d, d.h].join('×'), netL: Math.round(c.netL * 10) / 10, nan, junk: [...new Set(junk)], offs, pct: c.stockingPct, inp: ['W', 'D', 'H'].map(k => document.getElementById('inpCustom' + k)?.value).join('×'), toast: t.classList.contains('show') ? t.innerText.slice(0, 70) : '', hs: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const type = async (id, v) => { await p.evaluate(([id, v]) => { const e = document.getElementById(id); e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await wt(350); return look(); };
  const cases = [['inpCustomW', '200', /^200×/], ['inpCustomW', '250', /^200×/], ['inpCustomW', '5', /^20×/], ['inpCustomW', '', /^20×/], ['inpCustomW', '62.5', /^62\.5×/], ['inpCustomW', '-30', /^20×/], ['inpCustomW', '1e2', /^100×/], ['inpCustomD', '100', /×100×/], ['inpCustomD', '15', /×15×/], ['inpCustomH', '100', /×100$/], ['inpCustomH', '20', /×20$/], ['inpCustomW', '20', /^20×15×20$/]];
  for (const [id, v, rx] of cases) {
    const s = await type(id, v);
    ok(`${id}="${v}" → ${s.dims}, ${s.netL}L, stocking ${s.pct}%`, rx.test(s.dims) && !s.nan.length && !s.junk.length && !s.offs && s.netL > 0 && !s.hs && s.inp === s.dims, JSON.stringify(s));
  }
  await p.screenshot({ path: `../t451/cs_${LANG}_min.png` });
  // smallest possible tank, furnished: the picture and the home card still stand
  await p.evaluate(() => document.getElementById('btnShopBack')?.click()); await wt(700);
  const home = await p.evaluate(() => { const cv = document.querySelector('#tankCanvas, canvas'); const r = cv.getBoundingClientRect(); return { cv: Math.round(r.width) + '×' + Math.round(r.height), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' ¦ ').slice(0, 200), hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok('home with the 20×15×20 tank', !home.hs && !/NaN|undefined/.test(home.card) && parseInt(home.cv) > 100, JSON.stringify(home));
  await p.screenshot({ path: `../t451/cs_${LANG}_home.png` });
  // back to a sane custom size, then another language: same tank
  await p.evaluate(() => { const s = __SJ.state; s.customW = 62.5; s.customD = 31; s.customH = 37; __SJ.recalcAndRenderAll(true); }); await wt(900);
  const sig = () => p.evaluate(() => { const s = __SJ.state; return JSON.stringify({ t: s.tankPresetId, w: s.customW, d: s.customD, h: s.customH, st: s.stockCounts, pl: s.plantItems.length, hd: s.hardscapeItems.length, f: s.selectedFilterIds, day: s.day ?? s.simDay }); });
  const a = await sig();
  const other = LANG === 'en' ? 'http://sj.test/ja/' : 'http://sj.test/en/';
  await p.goto(other); await wt(1600);
  const b2 = await sig();
  ok('the tank is the same after changing language', a === b2, a.slice(0, 250) + ' ≠ ' + b2.slice(0, 250));
  const en = await p.evaluate(() => ({ start: document.body.classList.contains('sh-start'), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' ¦ ').slice(0, 160), hangul: (document.getElementById('simpleCard').innerText.match(/[가-힣]+/g) || []).slice(0, 4).join(',') }));
  ok('the other language shows My tank, in that language', !en.start && (LANG === 'ko' ? !en.hangul : true), JSON.stringify(en));
  console.log('r513c', LANG, PR, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
