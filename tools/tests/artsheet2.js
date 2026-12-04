// contact sheets of the current wood and plant drawings (large), to judge the art
const { chromium } = require('playwright'); const root = process.argv[2], tag = process.argv[3] || 'now';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
  await p.goto('file://' + root + '/' + (process.argv[4] || 'site3') + '/index.html?lang=ko'); await p.waitForTimeout(900);
  const lists = await p.evaluate(() => { __apply('intermediate'); const H = (typeof HARDSCAPES !== 'undefined' ? HARDSCAPES : window.__HS) , P = (typeof PLANTS !== 'undefined' ? PLANTS : window.__PL); return { wood: H.filter(h => h.cat === 'wood').map(h => [h.id, h.name.ko, h.w, h.h]), plants: P.map(x => [x.id, x.name.ko, x.w || 0.12, x.h || 0.3]) }; });
  console.log(lists.wood.length, lists.plants.length);
  const sheet = async (name, list, kind, cols, cw, ch) => {
    for (let k = 0; k * cols * 4 < list.length; k++) { const part = list.slice(k * cols * 4, (k + 1) * cols * 4);
      const url = await p.evaluate(({ part, kind, cols, cw, ch }) => { const c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(part.length / cols) * ch; const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, '#2a8fc4'); g.addColorStop(1, '#0b3a66'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
        part.forEach(([id, nm, w, h], i) => { const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch; const sc = Math.min((cw - 30) / w, (ch - 60) / h); const W = w * sc, Hh = h * sc;
          x.save(); x.translate(ox + cw / 2, oy + (ch - 24) / 2); x.strokeStyle = 'rgba(255,255,255,0.18)'; x.strokeRect(-W / 2, -Hh / 2, W, Hh); try { if (kind === 'wood') __dhi(x, id, W, Hh); else __dpi(x, id, W, Hh, id, 0); } catch (e) { x.fillStyle = 'red'; x.fillText(String(e.message).slice(0, 40), -80, -20); } x.restore();
          x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.textAlign = 'center'; x.fillText(nm.slice(0, 22), ox + cw / 2, oy + ch - 8); });
        return c.toDataURL(); }, { part, kind, cols, cw, ch });
      require('fs').writeFileSync(`${root}/art2/${name}_${tag}_${k}.png`, Buffer.from(url.split(',')[1], 'base64')); } };
  await sheet('wood', lists.wood, 'wood', 3, 400, 340);
  await sheet('plants', lists.plants, 'plant', 6, 200, 260);
  await b.close(); })();
