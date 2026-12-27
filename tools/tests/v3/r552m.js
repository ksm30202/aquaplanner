process.env.SJ_HOME = 'simple';
if (process.env.TOUR === '1') process.env.SJ_TOUR = '1';
// random taps in the simple home; after each: no error, no dead end, no stuck scroll lock. node r499m.js <seed> <steps> <lang> <w> <h>
const [, , SEED = '1', STEPS = '140', LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT (ran out of time, not a finding)'); process.exit(0); }, 108000).unref();
  let bad = 0; const trail = [];
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 220), '| after:', trail.slice(-6).join(' > ')); });
  p.on('dialog', d => d.dismiss().catch(() => {}));
  let s = +SEED * 7919 + 13; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
  const START = process.env.START || '';
  const openStart = async () => { await p.evaluate((START) => { if (__SJ.isExampleTank() || __SJ.isTankEmpty()) { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); } if (document.querySelector('.modal-backdrop.open')) return; if (START === 'find') document.querySelector('[data-find-open]')?.click(); if (START === 'care') (document.querySelector('[data-care-open], #btnCare, #btnCareOpen') || [...document.querySelectorAll('button')].find(e => /관리 수첩|Care notebook|お世話ノート/.test(e.textContent)))?.click(); }, START); await p.waitForTimeout(900); };
  for (let i = 0; i < +STEPS; i++) {
    if (!/^http:\/\/sj\.test\/(en\/|ja\/)?(index\.html)?([?#].*)?$/.test(p.url())) { trail.push('(left to ' + p.url().slice(14, 50) + ', back)'); await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1200); }
    if (START && !(await p.evaluate(() => !!document.querySelector('.modal-backdrop.open')).catch(() => true))) await openStart();
    const r1 = rnd(), r2 = rnd();
    const act = await p.evaluate(([r1, r2]) => {
      const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.pointerEvents !== 'none' && !e.disabled; };
      const top = document.querySelector('.tour-veil, #tourTip') ? document.querySelector('#tourTip') : null;
      const modal = [...document.querySelectorAll('.modal-backdrop.open')].pop();
      const v3 = document.getElementById('view3d'); const root = top || modal || v3 || document;
      let els = [...root.querySelectorAll('button, [role="button"], select, summary, a[href^="#"], input[type="checkbox"], input[type="range"], [data-sh], [data-view], [data-go]')].filter(vis)
        .filter(e => !e.closest('#homeIntro, footer, .site-footer') && !(e.tagName === 'A' && !/^#/.test(e.getAttribute('href') || '')) && !/btnLang|selLang|lang/i.test(e.id || ''));
      if (!els.length) return { none: true };
      const e = els[Math.floor(r1 * els.length)];
      e.scrollIntoView({ block: 'center' });
      const r = e.getBoundingClientRect(), x = r.left + r.width * (0.3 + 0.4 * r2), y = r.top + r.height / 2;
      const hit = document.elementFromPoint(x, y);
      const name = (e.id || [...Object.entries(e.dataset)].map(z => z.join('=')).join('+') || e.className || e.tagName).toString().slice(0, 40);
      if (e.tagName === 'SELECT') { const o = e.options[Math.floor(r2 * e.options.length)]; if (o) { e.value = o.value; e.dispatchEvent(new Event('change', { bubbles: true })); } return { name: 'select ' + name, done: true }; }
      if (e.type === 'range') { e.value = String(+e.min + (+e.max - +e.min) * r2); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return { name: 'range ' + name, done: true }; }
      return { name, x, y, covered: !(hit && (hit === e || e.contains(hit) || hit.contains(e))) };
    }, [r1, r2]);
    if (act.none) { trail.push('(nothing to press)'); }
    else if (!act.done) {
      trail.push(act.name);
      if (rnd() < 0.06) { await p.goBack().catch(() => {}); trail.push('(back)'); }
      else if (rnd() < 0.05) { await p.keyboard.press('Escape'); trail.push('(esc)'); }
      else if (mob) await p.touchscreen.tap(act.x, act.y).catch(() => {}); else await p.mouse.click(act.x, act.y).catch(() => {});
    } else trail.push(act.name);
    await p.waitForTimeout(140);
    const inv = await p.evaluate(() => {
      if (!window.__SJ) return { gone: true };
      const cl = document.body.classList, vis = e => e && e.getClientRects().length > 0;
      const modals = [...document.querySelectorAll('.modal-backdrop.open')];
      const m = modals[modals.length - 1];
      const tour = !!document.querySelector('#tourTip') && vis(document.querySelector('#tourTip'));
      const closeable = !m || [...m.querySelectorAll('button')].some(x => vis(x) && (/close|Close|✕|×|닫기|취소|cancel/i.test((x.id || '') + (x.className || '') + (x.textContent || '') + Object.keys(x.dataset).join()) ));
      const lock = getComputedStyle(document.body).overflow === 'hidden' || getComputedStyle(document.documentElement).overflow === 'hidden';
      const reason = !!m || tour || cl.contains('tank-full') || cl.contains('v3-open') || cl.contains('fish-eye') || vis(document.querySelector('.rc-bd, #replaceConfirm, .fs-sheet.open, #reportSheet:not([hidden])')) || cl.contains('modal-open');
      const card = document.getElementById('simpleCard');
      return { closeable, stuckLock: lock && !reason, hs: document.documentElement.scrollWidth > innerWidth + 1, tourNoBtn: tour && ![...document.querySelectorAll('#tourTip button')].some(vis), noWay: cl.contains('sh-on') && !m && !tour && !cl.contains('in-shop') && !cl.contains('tank-full') && card && !vis(card) && !vis(document.querySelector('#btnFullTank, .fs-exit, #btnFsExit, [data-fs-exit]')), cls: [...cl].join(' ').slice(0, 120), modal: m ? m.id : '' };
    }).catch(() => ({ nav: true }));
    if (inv.gone || inv.nav) continue;
    const probs = ['closeable', 'stuckLock', 'hs', 'tourNoBtn', 'noWay'].filter(k => k === 'closeable' ? !inv[k] : inv[k]);
    if (probs.length) {
      await p.waitForTimeout(500);
      const again = await p.evaluate(() => ({ lock: getComputedStyle(document.body).overflow === 'hidden', hs: document.documentElement.scrollWidth > innerWidth + 1 })).catch(() => ({}));
      if (probs.some(k => (k === 'stuckLock' && again.lock) || (k === 'hs' && again.hs) || !['stuckLock', 'hs'].includes(k))) {
        bad++; console.log(`BAD step ${i}: ${probs.join(',')} modal=${inv.modal} body="${inv.cls}" | after: ${trail.slice(-6).join(' > ')}`);
        await p.screenshot({ path: `../t451/m_${SEED}_${i}.png` });
        if (bad > 4) break;
        await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1200);
      }
    }
  }
  console.log('r499m seed', SEED, LANG, W, H, 'steps', trail.length, bad, 'bad');
  await b.close();
  process.exit(0);
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
