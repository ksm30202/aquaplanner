// every stone / decoration, plant and animal as drawn today: one transparent PNG each + labelled contact sheets + a list
const { chromium } = require('playwright'); const fs = require('fs'); const root = process.argv[2], out = root + '/export';
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1')); await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const L = await p.evaluate(() => { __apply('intermediate'); const cm = (id) => { const c = __icm(id, 'M'); return [c.w, c.h]; };
    return { hard: __HS.filter(h => !h.id.startsWith('dw_')).map(h => ({ id: h.id, ko: h.name.ko, en: h.name.en, cm: cm(h.id), cat: h.cat })),
      plants: __PL.map(h => ({ id: h.id, ko: h.name.ko, en: h.name.en, cm: cm(h.id), cat: h.zone || '' })),
      fish: SPECIES.filter(s => s.shape).map(s => ({ id: s.id, ko: s.name.ko, en: s.name.en, cm: [s.maxSize || s.size || '', ''], cat: s.cat + '/' + s.shape })) }; });
  const one = (kind, it) => p.evaluate(({ kind, it }) => { const S = 640, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.translate(S / 2, S / 2);
      if (kind === 'fish') { const sp = SPECIES.find(s => s.id === it.id); __dfi(x, sp, S * 0.8, S * 0.38, 0); }
      else { const ar = it.cm[0] / it.cm[1], w = ar >= 1 ? S * 0.8 : S * 0.8 * ar, h = ar >= 1 ? S * 0.8 / ar : S * 0.8; if (kind === 'hard') __dhi(x, it.id, w, h); else __dpi(x, it.id, w, h, it.id, 0); }
      return c.toDataURL(); }, { kind, it });
  const sheet = (kind, list, cols, title) => p.evaluate(({ kind, list, cols, title }) => { const cw = 230, ch = 250, c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(list.length / cols) * ch + 40; const x = c.getContext('2d');
      x.fillStyle = '#17456f'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = 'bold 20px sans-serif'; x.fillText(title, 12, 27);
      list.forEach((it, i) => { const ox = (i % cols) * cw, oy = 40 + Math.floor(i / cols) * ch; x.save(); x.translate(ox + cw / 2, oy + 100);
        try { if (kind === 'fish') __dfi(x, SPECIES.find(s => s.id === it.id), 180, 86, 0); else { const ar = it.cm[0] / it.cm[1], w = ar >= 1 ? 180 : 180 * ar, h = ar >= 1 ? 180 / ar : 180; kind === 'hard' ? __dhi(x, it.id, w, h) : __dpi(x, it.id, w, h, it.id, 0); } } catch (e) {}
        x.restore(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '13px sans-serif'; x.fillText(it.ko.slice(0, 17), ox + cw / 2, oy + 218); x.fillStyle = '#9fd0f5'; x.font = '11px monospace'; x.fillText(it.id, ox + cw / 2, oy + 236); x.textAlign = 'left'; });
      return c.toDataURL(); }, { kind, list, cols, title });
  const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  const safe = (s) => s.replace(/[\/\\:*?"<>|]/g, '_').replace(/\s+/g, ' ').trim();
  const dirs = { hard: '1_돌_장식', plants: '2_수초', fish: '3_생물' }, titles = { hard: '돌 · 장식 (현재 그림)', plants: '수초 (현재 그림)', fish: '생물 (현재 그림)' };
  let csv = '분류,파일명(id),이름,영문,가로cm,세로cm,종류\n';
  for (const k of ['hard', 'plants', 'fish']) { const kind = k === 'plants' ? 'plant' : k;
    for (const it of L[k]) { save(`${out}/${dirs[k]}/${it.id}__${safe(it.ko)}.png`, await one(kind, it)); csv += [titles[k].split(' (')[0], it.id, `"${it.ko}"`, `"${it.en}"`, it.cm[0], it.cm[1], it.cat].join(',') + '\n'; }
    const per = 30; for (let i = 0; i * per < L[k].length; i++) save(`${out}/0_목록/${dirs[k]}_${i + 1}.png`, await sheet(kind, L[k].slice(i * per, (i + 1) * per), 6, `${titles[k]} ${i + 1}`));
    console.log(k, L[k].length); }
  fs.writeFileSync(out + '/0_목록/목록.csv', '﻿' + csv); await b.close(); })();
