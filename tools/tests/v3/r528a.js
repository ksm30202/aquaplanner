process.env.SJ_HOME = 'simple';
// acclimation timer with a clock we move by hand: counts down, steps on, survives a reload and a closed sheet, pause/resume, all the way to done. node r528a.js <lang> <w> <mode general|drip>
const [, , LANG = 'ko', W = 390, MODE = 'general'] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 110000).unref();
  const c = await b.newContext({ viewport: { width: +W, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let bad = 0; const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
  const ok = (cond, msg, extra) => { if (!cond) { bad++; console.log('BAD', msg, extra === undefined ? '' : JSON.stringify(extra).slice(0, 260)); } };
  await p.clock.install({ time: new Date('2026-12-26T10:00:00') });
  const url = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const boot = async () => { await p.goto(url); await p.clock.runFor(2500); await p.evaluate(() => { if (__SJ.isTankEmpty?.() || document.body.classList.contains('sh-start')) { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); } }); await p.clock.runFor(500); };
  const open = async () => { await p.evaluate(() => __SJ.openToolsModal('acclimate')); await p.clock.runFor(400); };
  const st = () => p.evaluate(() => { const m = document.getElementById('toolsModal'); const pill = document.getElementById('acclimFloatPill'); return { open: m?.classList.contains('open'), clock: document.getElementById('tlAcclimClock')?.textContent, bar: document.getElementById('tlAcclimBar')?.style.width, lbl: document.querySelector('.acclim-step-lbl')?.textContent, acts: [...document.querySelectorAll('[data-acclim-act]')].filter(e => e.getClientRects().length).map(e => e.dataset.acclimAct), mode: document.querySelector('[data-acclim-mode].on')?.dataset.acclimMode, steps: [...document.querySelectorAll('.acclim-st')].map(e => e.classList.contains('done') ? 'd' : e.classList.contains('cur') ? 'c' : '-').join(''), pill: pill && pill.getClientRects().length ? pill.textContent : '', saved: JSON.parse(localStorage.getItem('aq_acclim_v1') || 'null'), toast: [...document.querySelectorAll('.toast, #toast')].map(e => e.textContent).join('|').slice(0, 80) }; });
  const act = async (a) => { await p.evaluate((a) => document.querySelector('[data-acclim-act="' + a + '"]').click(), a); await p.clock.runFor(300); };
  const sec = (s) => { const m = /(\d+):(\d+)/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : -1; };
  await boot(); await open();
  if (MODE !== 'general') { await p.evaluate((m) => document.querySelector('[data-acclim-mode="' + m + '"]').click(), MODE); await p.clock.runFor(300); }
  let s = await st(); const steps = s.steps.length; const first = sec(s.clock);
  ok(s.mode === MODE && steps >= 3 && first > 0 && s.acts.includes('toggle'), 'start state', s);
  console.log('mode', s.mode, 'steps', steps, 'first step', first, 's');
  // run, check it counts by the clock
  await act('toggle'); await p.clock.fastForward(60000); await p.clock.runFor(1200); s = await st();
  ok(Math.abs(sec(s.clock) - (first - 60)) <= 2, 'counts 60 s down', s.clock); ok(parseInt(s.bar) > 0, 'bar moves', s.bar);
  // pause holds, resume continues
  await act('toggle'); const held = sec((await st()).clock); await p.clock.fastForward(120000); await p.clock.runFor(1200); s = await st(); ok(sec(s.clock) === held, 'pause holds', [held, s.clock]);
  await act('toggle'); await p.clock.fastForward(30000); await p.clock.runFor(1200); s = await st(); ok(Math.abs(sec(s.clock) - (held - 30)) <= 2, 'resume continues', [held, s.clock]);
  // closed sheet: the pill shows the time and reopens the sheet
  await p.evaluate(() => document.querySelector('#toolsModal [data-tools-close]').click()); await p.clock.runFor(1500); s = await st();
  ok(!s.open, 'sheet closed', s.open); ok(/\d\d:\d\d/.test(s.pill), 'pill with time while closed', s.pill);
  const pillBox = await p.evaluate(() => { const e = document.getElementById('acclimFloatPill'); const r = e?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), innerWidth, innerHeight] : null; });
  ok(pillBox && pillBox[0] >= 0 && pillBox[2] <= pillBox[4] && pillBox[3] <= pillBox[5], 'pill on screen', pillBox);
  // reload in the middle of a step: goes on from the right time
  const before = sec(s.pill); await p.clock.fastForward(20000); await p.clock.runFor(1200); await boot(); s = await st();
  ok(/\d\d:\d\d/.test(s.pill) && Math.abs(sec(s.pill) - (before - 23)) <= 6, 'after reload the pill continues', [before, s.pill]);
  await p.evaluate(() => document.getElementById('acclimFloatPill')?.click()); await p.clock.runFor(500); s = await st(); ok(s.open && sec(s.clock) > 0 && s.steps[0] === 'c', 'pill opens the timer', s);
  // through every step
  for (let i = 0; i < steps; i++) {
    s = await st(); const left = sec(s.clock);
    await p.clock.fastForward((left + 3) * 1000); await p.clock.runFor(1500); s = await st();
    ok(sec(s.clock) === 0, `step ${i + 1} reaches 0`, s.clock);
    if (i < steps - 1) { ok(s.acts.includes('next-start'), `step ${i + 1}: offers the next step`, s.acts); await act('next-start'); s = await st(); ok(s.steps[i] === 'd' && s.steps[i + 1] === 'c' && sec(s.clock) > 0 && s.saved?.run === true, `step ${i + 2} runs`, s); }
    else { ok(s.acts.includes('next'), 'last step: offers finish', s.acts); await act('next'); s = await st(); ok(/^d+$/.test(s.steps) && s.acts.includes('reset') && !s.acts.includes('toggle'), 'done state', s); ok(!s.pill, 'no pill when done', s.pill); }
  }
  // a finished step while the sheet is closed and the page reloaded: waits for the user, no skipping
  await act('reset'); s = await st(); ok(s.steps[0] === 'c' && sec(s.clock) === first, 'reset to the start', s);
  await act('toggle'); await p.clock.runFor(5000); await boot(); await p.clock.fastForward((first + 60) * 1000); await p.clock.runFor(1500); s = await st();
  ok(s.pill && !/\d\d:\d\d/.test(s.pill), 'finished step shows "tap next" pill', s.pill);
  await open(); s = await st(); ok(s.steps[0] === 'c' && sec(s.clock) === 0 && s.acts.includes('next-start'), 'step 1 waits at 0', s);
  // jump to a step, then away for 13 hours: starts over
  await p.evaluate(() => document.querySelectorAll('[data-acclim-jump]')[2].click()); await p.clock.runFor(300); s = await st(); ok(s.steps[2] === 'c' && sec(s.clock) > 0, 'jump to step 3', s);
  await act('toggle'); await p.clock.fastForward(10000); await p.clock.runFor(1200); await p.clock.setSystemTime(new Date('2026-12-27T02:00:00')); await boot(); await open(); s = await st();
  ok(s.steps[0] === 'c' && sec(s.clock) === first && !s.pill, 'after 13 h it starts over', s);
  if (errs.length) { bad++; console.log('BAD page errors', [...new Set(errs)].slice(0, 3).join(' | ')); }
  console.log('r528a', LANG, W, MODE, 'bad', bad);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 400)); process.exit(1); });
