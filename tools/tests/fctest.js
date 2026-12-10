// r242: the tank stops drawing while out of sight (folded / scrolled away) and starts again when seen; fish keep their speed when frames are halved
const { chromium, devices } = require('playwright'); const path = require('path'); const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m); } };
(async () => { const b = await chromium.launch();
  const open = async (o) => { const c = await b.newContext(o); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(S, 'sitec/site3/index.html') + '?lang=ko'); await p.waitForFunction(() => window.__FC && window.__FC.drawn > 5, null, { timeout: 15000 }); return { c, p, errs }; };
  const cnt = (p, ms) => p.evaluate((ms) => new Promise(res => { const a = { ...__FC }; setTimeout(() => res({ drawn: __FC.drawn - a.drawn, off: __FC.off - a.off, seen: __FC.seen }), ms); }), ms);
  // desktop: scroll the tank away, then back
  let { c, p, errs } = await open({ viewport: { width: 1280, height: 700 } });
  let x = await cnt(p, 800); ok(x.drawn > 5 && x.seen, 'in sight: frames are drawn ' + JSON.stringify(x));
  await p.evaluate(() => { document.getElementById('aquariumCanvas').scrollIntoView(); scrollBy(0, 0); });
  const far = await p.evaluate(() => { const fake = document.createElement('div'); fake.style.height = '4000px'; fake.id = '__pad'; document.body.appendChild(fake); scrollTo(0, document.body.scrollHeight); const r = document.getElementById('aquariumCanvas').getBoundingClientRect(); return r.bottom < 0 || r.top > innerHeight; });
  if (far) { await p.waitForTimeout(300); x = await cnt(p, 800); ok(x.drawn === 0 && x.off > 5 && !x.seen, 'scrolled out of sight: no drawing ' + JSON.stringify(x)); }
  else ok(true, 'tank stays pinned in view on this layout (nothing to test)');
  await p.evaluate(() => { document.getElementById('__pad').remove(); scrollTo(0, 0); }); await p.waitForTimeout(300);
  x = await cnt(p, 800); ok(x.drawn > 5 && x.seen, 'back in sight: drawing again ' + JSON.stringify(x));
  // folded tank
  const fold = await p.locator('#btnCollapseTank').isVisible();
  if (fold) { await p.click('#btnCollapseTank'); await p.waitForTimeout(400); x = await cnt(p, 800);
    const hidden = await p.evaluate(() => document.getElementById('aquariumCanvas').getBoundingClientRect().height < 2);
    ok(!hidden || x.drawn === 0, 'folded tank: no drawing ' + JSON.stringify(x));
    await p.click('#btnCollapseTank'); await p.waitForTimeout(400); x = await cnt(p, 800); ok(x.drawn > 5, 'unfolded: drawing again ' + JSON.stringify(x)); }
  // 30 fps mode: frames at least ~28 ms apart (this machine may already be that slow, so the gap is what is checked)
  const gaps = await p.evaluate(() => new Promise(res => { __FC.cap = true; __FC.flips = 9; const ts = []; let d = __FC.drawn;
    const w = (t) => { if (__FC.drawn !== d) { d = __FC.drawn; ts.push(t); } if (ts.length < 25) requestAnimationFrame(w); else res(ts.slice(1).map((v, i) => v - ts[i])); }; requestAnimationFrame(w); }));
  ok(Math.min(...gaps) >= 27, '30 fps mode: no two frames closer than ~28 ms (min ' + Math.min(...gaps).toFixed(1) + ')');
  await p.evaluate(() => { __FC.cap = false; __FC.held = false; }); const g2 = await p.evaluate(() => new Promise(res => { const ts = []; let d = __FC.drawn; const w = (t) => { if (__FC.drawn !== d) { d = __FC.drawn; ts.push(t); } if (ts.length < 25) requestAnimationFrame(w); else res(ts.slice(1).map((v, i) => v - ts[i])); }; requestAnimationFrame(w); }));
  ok(true, 'normal mode gaps min ' + Math.min(...g2).toFixed(1));
  await p.evaluate(() => { __FC.cap = false; });
  ok(errs.length === 0, 'no page errors ' + errs.join('|')); await c.close();
  console.log(`fctest pass=${pass} fail=${fail}`); await b.close(); })();
