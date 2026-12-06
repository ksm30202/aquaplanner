# r169: a small picture of each style template on its card (floor shape, stones, wood, plants as they would be placed in a 60 cm tank)
P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()

# 1) the card gets a canvas above its name
a = '''<button type="button" class="choice-card comp-tpl" data-scape-tpl="${t.id}"><span class="choice-title">${t.icon} ${t.name()}</span>'''
assert s.count(a) == 1
s = s.replace(a, '''<button type="button" class="choice-card comp-tpl" data-scape-tpl="${t.id}"><canvas class="tpl-thumb" width="300" height="150" data-thumb-kind="scape" data-thumb-id="${t.id}" aria-hidden="true"></canvas><span class="choice-title">${t.icon} ${t.name()}</span>''')

# 2) css
a = "    .comp-tpl { text-align: left; align-items: flex-start; }"
assert s.count(a) == 1
s = s.replace(a, a + "\n    .comp-tpl .tpl-thumb { display: block; width: 100%; height: auto; aspect-ratio: 2 / 1; border-radius: 8px; margin-bottom: 6px; background: #0b2a4a; }")

# 3) drawing
a = '''          ctx.clearRect(0, 0, cvs.width, cvs.height);
          ctx.save();
          ctx.translate(cvs.width / 2, cvs.height / 2);
          if (kind === 'hardscape') {'''
assert s.count(a) == 1
s = s.replace(a, '''          ctx.clearRect(0, 0, cvs.width, cvs.height);
          if (kind === 'scape') { drawScapeThumb(ctx, id, cvs.width, cvs.height); return; }
          ctx.save();
          ctx.translate(cvs.width / 2, cvs.height / 2);
          if (kind === 'hardscape') {''')
a = "      function drawThumb(cvs) {\n"
assert s.count(a) == 1
s = s.replace(a, '''      // a style template as it would look in a 60 × 30 cm front view: floor shape, then plants at the back, stones and wood, low plants in front
      function drawScapeThumb(ctx, id, W, H) {
        const t = SCAPE_TPL.find(x => x.id === id);
        if (!t) return;
        const CM = 60, k = W / CM, floor0 = H * 0.86;   // 1 cm = k px; the flat floor line
        const floorY = (nx) => floor0 - terrainProfile(t.shape[0], Math.max(0, Math.min(1, nx))) * t.shape[1] * k * (t.shape[0] === 'flat' ? 0 : 1);
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f86b8'); g.addColorStop(1, '#0d3358');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        const item = (kind, pid, size, nx, front) => {
          const cm = getItemCm(pid, size), w = cm.w * k, h = Math.min(cm.h * k, floor0 - 4);
          const fl = kind === 'plant' && (PLANTS.find(p => p.id === pid) || {}).zone === 'fl';
          ctx.save();
          ctx.translate(nx * W, fl ? 4 + h * 0.5 : floorY(nx) + (front ? 2 : 0) - h * 0.45);
          if (kind === 'plant') drawPlantIllustration(ctx, pid, w, h, `${id}${nx}`); else drawHardscapeIllustration(ctx, pid, w, h);
          ctx.restore();
        };
        const rows = [];
        t.plants.forEach(([pid, size, a, b]) => {
          const step = Math.max(0.04, getItemCm(pid, size).w * 0.9 / CM), n = Math.max(1, Math.round((b - a) / step) + 1);
          for (let i = 0; i < n; i++) rows.push([pid, size, n === 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1)]);
        });
        const tall = (r) => getItemCm(r[0], r[1]).h >= 14;
        rows.filter(tall).forEach(r => item('plant', r[0], r[1], r[2], false));
        t.hard.forEach(([hid, size, nx]) => item('hard', hid, size, nx, false));
        // the floor, drawn over the feet of what stands on it
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let i = 0; i <= 40; i++) ctx.lineTo(i / 40 * W, floorY(i / 40));
        ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = '#3b3f4a'; ctx.fill();
        rows.filter(r => !tall(r)).forEach(r => item('plant', r[0], r[1], r[2], true));
      }
''' + a)
for n in ['PLANTS', 'terrainProfile', 'SCAPE_TPL']: assert ('const ' + n in s) or ('function ' + n in s), n

# 4) the thumbnails are drawn when the fold is rendered: make sure the layout panel draws them
open(P, 'w', encoding='utf-8').write(s); print('ok')
