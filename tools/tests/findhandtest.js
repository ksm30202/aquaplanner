// r219: a fish held in a hand inside a tight frame — the outline is split from the hand by colour, a shine is not read as spots.  node findhandtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const run = (o) => p.evaluate(async (o) => {
    const cv = document.createElement('canvas'); cv.width = 480; cv.height = 640; const x = cv.getContext('2d');
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#c9a08a'; x.fillRect(0, 0, 480, 640);                       // a palm
    x.fillStyle = '#b8907a'; for (let k = 0; k < 4; k++) x.fillRect(60 + k * 95, 0, 70, 640);   // fingers, a little darker
    x.fillStyle = '#d9b3a0'; for (let k = 0; k < 4; k++) x.fillRect(125 + k * 95, 0, 8, 640);  // light creases
    if (o.hard) { x.fillStyle = '#4a3328'; for (let k = 0; k < 5; k++) x.fillRect(48 + k * 95, 0, 12, 640); x.fillStyle = '#efe6df'; x.fillRect(0, 560, 480, 80); }   // dark gaps between the fingers, a bright sleeve
    const L = 400, D = L / o.ratio; x.save(); x.translate(240, 320); x.rotate(Math.PI / 2);      // held head up, like a phone photo
    x.beginPath(); x.ellipse(0, 0, L / 2, D / 2, 0, 0, Math.PI * 2); x.clip();
    const g = x.createLinearGradient(0, -D / 2, 0, D / 2); g.addColorStop(0, '#3f4a52'); g.addColorStop(1, '#7d8a90'); x.fillStyle = g; x.fillRect(-L, -D, 2 * L, 2 * D);
    if (o.shine) { x.fillStyle = 'rgba(190, 215, 230, 0.8)'; x.beginPath(); x.ellipse(L * 0.1, D * 0.22, L * 0.22, D * 0.16, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(220, 170, 60, 0.8)'; x.beginPath(); x.ellipse(-L * 0.32, -D * 0.05, L * 0.09, D * 0.2, 0, 0, Math.PI * 2); x.fill(); }
    if (o.dots) { x.fillStyle = 'rgba(15, 15, 12, 0.85)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((rnd() - 0.5) * L * 0.85, (rnd() - 0.5) * D * 0.75, D * 0.07, 0, Math.PI * 2); x.fill(); } }
    x.restore();
    const im = x.getImageData(0, 0, 480, 640); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * 12; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
    const hw = D / 2 / 480 + 0.01, hh = L / 2 / 640 + 0.01;
    const a = __fa(cv, { x0: 0.5 - hw, y0: 0.5 - hh, x1: 0.5 + hw, y1: 0.5 + hh }, false);
    return { ok: a.ok, ratio: a.ratio, pat: a.pat, seg: !!a.bySeg, byBox: !!a.byBox, sD: a.sD, sB: a.sB, sS: a.sS, ac: a.ac, nDark: a.nDark, bigDark: a.bigDark, sk: a.sk }; }, o);
  let a = await run({ ratio: 3, shine: true });
  ok('a deep fish with a shine and a golden glint, in a hand, tight frame: no spots read', a.ok && a.pat !== 'd', JSON.stringify(a));
  ok('…and its outline is found (not just the frame), proportion within 15%', !a.byBox && Math.abs(a.ratio - 3) < 0.45, JSON.stringify(a));
  a = await run({ ratio: 3, shine: true, hard: true });
  ok('the same fish over a hand with dark finger gaps and a bright sleeve: outline found, proportion within 15%, no spots', a.ok && !a.byBox && a.pat !== 'd' && Math.abs(a.ratio - 3) < 0.45, JSON.stringify(a));
  a = await run({ ratio: 4.5, dots: true });
  ok('a spotted fish in a hand, tight frame: spots are still read', a.ok && a.pat === 'd' && Math.abs(a.ratio - 4.5) < 0.7, JSON.stringify(a));
  a = await run({ ratio: 3 });
  ok('a plain deep fish in a hand: proportion within 15%, not spots', a.ok && a.pat !== 'd' && Math.abs(a.ratio - 3) < 0.45, JSON.stringify(a));
  ok('no page errors', !errs.length, errs.join(' | '));
  R.forEach(x => console.log(x)); console.log(`findhandtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
