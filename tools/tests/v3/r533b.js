// with the visitor's frame given (our hand-marked boxes): how the reading goes. node r533b.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = path.join(__dirname, '..', 'evalph'); const gt = JSON.parse(fs.readFileSync(path.join(DIR, 'gt.json'), 'utf8')), HEAD = JSON.parse(fs.readFileSync(path.join(DIR, 'head.json'), 'utf8'));
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref();
  const c = await b.newContext({ viewport: { width: 900, height: 800 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => document.getElementById('btnHomeFind').click()); await p.waitForFunction(() => window.__SJ.findAnalyze);
  const rows = [];
  for (const [f, g] of Object.entries(gt)) { const id = f.split('__')[0]; const data = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, 'img', f)).toString('base64');
    rows.push({ f, g, ...(await p.evaluate(async ([data, id, g, hd]) => { const SJ = window.__SJ; const im = new Image(); im.src = data; await im.decode(); const W = im.naturalWidth, H = im.naturalHeight;
      const a = SJ.findAnalyze(im, { x0: g[0], y0: g[1], x1: g[2], y1: g[3] }, false); if (!a.ok) return { ok: false };
      const ids = Object.keys(SJ.FIND_REAL_SIG); const rk = (h) => { const q = { ratio: a.ratio }; if (a.sig) q.sig = h ? { ...a.sig, h } : a.sig; const sc = ids.map(x => ({ id: x, ...SJ.findScore(x, q) })).sort((x, y) => (y.sim ?? -1) - (x.sim ?? -1) || x.rd - y.rd); return sc.findIndex(x => x.id === id) + 1; }; const vertical = (g[3] - g[1]) * H > (g[2] - g[0]) * W; const lowEnd = hd === 'L' || hd === 'U'; const sc = [{ id }];
      const bw = (g[2] - g[0]) * W, bh = (g[3] - g[1]) * H; return { ok: true, how: a.bySeg ? 'colour split' : a.byBox ? 'frame only' : 'outline', ratio: +a.ratio.toFixed(2), boxRatio: +(Math.max(bw, bh) / Math.min(bw, bh)).toFixed(2), rank: rk(0), rankA: rk(lowEnd ? 1 : -1), rankB: rk(lowEnd ? -1 : 1), hasSig: !!a.sig }; }, [data, id, g, HEAD[f]])) }); }
  const ok = rows.filter(r => r.ok); const cnt = {}; ok.forEach(r => cnt[r.how] = (cnt[r.how] || 0) + 1);
  const s = ok.filter(r => r.hasSig);
  for (const k of ['rank', 'rankA', 'rankB']) { const s2 = rows.filter(r => r.ok && r.hasSig); console.log(k, 'top1', s2.filter(r => r[k] === 1).length, 'top3', s2.filter(r => r[k] <= 3).length, 'top5', s2.filter(r => r[k] <= 5).length, 'top10', s2.filter(r => r[k] <= 10).length, 'median', s2.map(r => r[k]).sort((a, b) => a - b)[s2.length >> 1], 'mean', (s2.reduce((a, r) => a + r[k], 0) / s2.length).toFixed(1)); }
  console.log('photos', rows.length, 'read', ok.length, JSON.stringify(cnt), '| with signature', s.length, 'top1', s.filter(r => r.rank === 1).length, 'top5', s.filter(r => r.rank <= 5).length, 'top10', s.filter(r => r.rank <= 10).length, 'median rank', s.map(r => r.rank).sort((a, b) => a - b)[s.length >> 1]);
  await b.close(); })();
