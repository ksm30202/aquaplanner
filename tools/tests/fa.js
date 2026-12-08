// run findAnalyze on a photo with a frame: node fa.js S img x0 y0 x1 y1
const { chromium } = require('playwright'); const [S, f, ...bx] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const url = 'data:image/png;base64,' + require('fs').readFileSync(f).toString('base64');
  const r = await p.evaluate(async ([url, bx]) => { const im = new Image(); im.src = url; await im.decode();
    const box = bx.length ? { x0: +bx[0], y0: +bx[1], x1: +bx[2], y1: +bx[3] } : null;
    const a = __fa(im, box, false); const q = { ratio: a.ratio, pat: a.pat, col: a.tone };
    const ids = __SP.filter(s => s.cat === 'native' && s.id.startsWith('kr_') && !s.id.startsWith('kr_sh')).map(s => s.id).map(id => ({ id, s: __fsc(id, q) })).sort((x, y) => (y.s.n - x.s.n) || (x.s.rd - y.s.rd)).slice(0, 8).map(x => x.id.replace('kr_', '') + ':' + x.s.n + '/' + x.s.m);
    return { a: { ...a, fit: undefined, bb: undefined }, ids }; }, [url, bx]);
  console.log(JSON.stringify(r)); await b.close(); })();
