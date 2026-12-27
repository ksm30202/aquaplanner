// how often the fish finder's photo analysis puts the right species first / in the top 3 / top 5, on real observation photos kept outside the repo.
// node r532e.js <part> <parts> <out.json>    (photos: $S/evalph/img/<id>__<n>.jpg)
const [, , PART = 0, PARTS = 1, OUT = ''] = process.argv;
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = process.env.DIR || path.join(__dirname, '..', 'evalph', 'img');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: 900, height: 800 }, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => console.log('pageerror', e.message.slice(0, 160)));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('btnHomeFind').click()); await p.waitForFunction(() => window.__SJ.findAnalyze, null, { timeout: 15000 });
  const GT = process.env.GT ? Object.keys(JSON.parse(fs.readFileSync(path.join(DIR, '..', 'gt.json'), 'utf8'))) : null;
  const files = (GT || fs.readdirSync(DIR).filter(f => /\.jpg$/.test(f))).sort().filter((f, i) => i % +PARTS === +PART);
  const rows = [];
  for (const f of files) {
    const id = f.split('__')[0]; const data = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, f)).toString('base64');
    const r = await p.evaluate(async ([data, id]) => { const SJ = window.__SJ; const im = new Image(); im.src = data; try { await im.decode(); } catch (_) { return { err: 'decode' }; }
      const t0 = performance.now(); let a = { ok: false }; try { a = SJ.findAnalyze(im, null, false); } catch (e) { return { err: e.message.slice(0, 80) }; } const ms = Math.round(performance.now() - t0);
      if (!a.ok) return { ok: false, ms, why: a.why, why2: a.why2, det: { ratio: a.ratio, fill: a.fill, onEdge: a.onEdge, part: a.part, leak: a.leak, t2: a.t2 }, rbb: a.bb, fish: a.fish };
      const q = { ratio: a.ratio }; if (a.fin) q.fin = 'w'; if (a.sig) q.sig = a.sig; const auto = {}; if (a.pat) { q.pat = a.pat; auto.pat = true; } if (a.tone) { q.col = a.tone; auto.col = true; }
      const ids = Object.keys(SJ.FIND_REAL_SIG); const sc = ids.map((x, i) => ({ id: x, i, ...SJ.findScore(x, q) }));
      sc.sort((x, y) => (x.out - y.out) || (SJ.findRank(y, auto) - SJ.findRank(x, auto)) || (Math.round(x.rd * 20) - Math.round(y.rd * 20)) || (x.i - y.i));
      const bySim = [...sc].sort((x, y) => (y.sim ?? -1) - (x.sim ?? -1));
      const olc = (() => { const o = a.ol, B = a.bb; if (!o) return 'none'; if (o.some(v => !(v >= 0 && v <= 1))) return 'range'; if (!B) return 'ok'; let out = 0; for (let k = 0; k < o.length; k += 2) if (o[k] < B.x0 - 0.03 || o[k] > B.x1 + 0.03 || o[k + 1] < B.y0 - 0.03 || o[k + 1] > B.y1 + 0.03) out++; return out > 2 ? 'outside' + out : 'ok'; })(); return { olc, ok: true, ms, rank: sc.findIndex(x => x.id === id) + 1, simRank: bySim.findIndex(x => x.id === id) + 1, top: sc.slice(0, 3).map(x => x.id), sim: sc.find(x => x.id === id)?.sim, topSim: sc[0].sim, ratio: a.ratio, pat: a.pat || '', tone: a.tone || '', sig: a.sig || null, bb: a.bb || null, fish: a.fish, leak: a.leak, w: im.naturalWidth, h: im.naturalHeight };
    }, [data, id]);
    rows.push({ f, id, ...r });
  }
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(rows));
  const ok = rows.filter(r => r.ok); const pct = (n, d) => d ? Math.round(100 * n / d) + '%' : '-';
  console.log(`part ${PART}: photos ${rows.length}, analysed ${ok.length} (${pct(ok.length, rows.length)}), top1 ${pct(ok.filter(r => r.rank === 1).length, ok.length)}, top3 ${pct(ok.filter(r => r.rank <= 3).length, ok.length)}, top5 ${pct(ok.filter(r => r.rank <= 5).length, ok.length)}, top10 ${pct(ok.filter(r => r.rank <= 10).length, ok.length)}, ms median ${ok.map(r => r.ms).sort((a, b) => a - b)[ok.length >> 1]}`);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
