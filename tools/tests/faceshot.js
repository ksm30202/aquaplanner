// before/after sheet of fish drawings: node faceshot.js <oldSiteDir> <newSiteDir> '<ids json>' out.png [cols]
const { chromium } = require('playwright'); const fs = require('fs');
const [oldD, newD, idsJ, out, colsA] = process.argv.slice(2); const ids = JSON.parse(idsJ); const cols = +colsA || 2;
(async () => { const b = await chromium.launch();
  const grab = async (dir) => { const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + dir + '/index.html?lang=ko'); await p.waitForTimeout(1200);
    const r = await p.evaluate((ids) => ids.map(id => { const sp = (window.__SP || SPECIES).find(s => s.id === id); if (!sp) return { id, name: id, big: '', small: '' };
      const mk = (W, H, fw, fh) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb(17,57,92)'); g.addColorStop(1, 'rgb(5,26,45)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.save(); x.translate(W / 2, H / 2); __dfi(x, sp, fw, fh, 0); x.restore(); return c.toDataURL('image/png'); };
      return { id, name: sp.name.ko, big: mk(360, 200, 300, 150), small: mk(90, 50, 64, 34) }; }), ids);
    if (errs.length) console.log('ERR', dir, errs.join('|').slice(0, 300)); await p.close(); return r; };
  const A = await grab(oldD), B = await grab(newD);
  const html = `<html><body style="margin:0;background:#0b1220;font-family:sans-serif;color:#e2e8f0"><div style="display:grid;grid-template-columns:repeat(${cols},auto);gap:14px;padding:16px;width:max-content">` +
    ids.map((id, i) => `<div style="background:#111a2e;border-radius:10px;padding:8px"><div style="font-size:17px;font-weight:700;margin:2px 4px 6px">${B[i].name}</div><div style="display:flex;gap:6px;align-items:flex-end">` +
      [['바꾸기 전', A[i]], ['바꾼 후', B[i]]].map(([t, x]) => `<div><div style="font-size:12px;color:#94a3b8;margin:0 2px 3px">${t}</div><img src="${x.big}" width="360" height="200" style="display:block;border-radius:6px"><img src="${x.small}" width="90" height="50" style="display:block;margin-top:4px;border-radius:4px"></div>`).join('') + `</div></div>`).join('') + `</div></body></html>`;
  const p = await b.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 }); await p.setContent(html); await p.waitForTimeout(400);
  const el = await p.$('body > div'); await el.screenshot({ path: out }); console.log('saved', out); await b.close(); })();
