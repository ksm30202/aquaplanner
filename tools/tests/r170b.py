P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# litter that lies flat on the floor takes no swimming room
rep("        state.hardscapeItems.forEach(it => { const cm = getItemCm(it.id, it.size); area += cm.w * cm.d; });\n        return Math.round((area / (dims.w * dims.d)) * 100);",
    "        state.hardscapeItems.forEach(it => { if (FLOOR_LITTER.has(it.id)) return; const cm = getItemCm(it.id, it.size); area += cm.w * cm.d; });\n        return Math.round((area / (dims.w * dims.d)) * 100);")
rep("      function getFootprintPct(extraArea = 0) {", "      const FLOOR_LITTER = new Set(['bio_catappa', 'bio_leaf_litter', 'bio_alder_cones', 'bio_seed_pods', 'bio_gravel_pile', 'bio_pebbles']);   // lie flat: fish swim right over them\n      function getFootprintPct(extraArea = 0) {")
rep("          const fp = getFootprintPct(cm.w * cm.d);", "          const fp = getFootprintPct(FLOOR_LITTER.has(id) ? 0 : cm.w * cm.d);")

# the root tangle: a stump on the floor with fine roots spreading up and out (not a stub hanging in mid-water)
a = s.index("        } else if (id === 'bio_roots') {"); b = s.index("        } else if (id === 'bio_alder_cones') {")
s = s[:a] + r'''        } else if (id === 'bio_roots') {   // a washed-out root wad: a short stump on the floor, fine roots forking up and outwards
          ctx.lineCap = 'round';
          const fork = (x, y, ang, len, t, depth, c) => {
            const bend = (rnd() - 0.5) * 0.7, x2 = x + Math.sin(ang) * len, y2 = Math.max(base - h * 0.95, y - Math.cos(ang) * len), cx2 = x + Math.sin(ang + bend) * len * 0.55, cy2 = y - Math.cos(ang + bend) * len * 0.55;
            const X2 = Math.max(-w * 0.49, Math.min(w * 0.49, x2));
            ctx.strokeStyle = shade(c, -0.5); ctx.lineWidth = t + lw(0.01); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx2, cy2, X2, y2); ctx.stroke();
            ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx2, cy2, X2, y2); ctx.stroke();
            if (depth > 0) { const n = depth > 1 ? 2 : 1 + (rnd() > 0.4 ? 1 : 0); for (let i = 0; i < n; i++) fork(X2, y2, ang + (i ? 1 : -1) * (0.25 + rnd() * 0.5) + (rnd() - 0.5) * 0.2, len * (0.55 + rnd() * 0.25), Math.max(0.6, t * 0.62), depth - 1, c); }
          };
          for (let i = 0; i < 7; i++) fork((i / 6 - 0.5) * w * 0.3, base - h * 0.1, (i / 6 - 0.5) * 1.7 + (rnd() - 0.5) * 0.2, h * (0.3 + rnd() * 0.12), Math.max(1.2, w * 0.05), 3, BROWN[i % BROWN.length]);
          const g = ctx.createLinearGradient(0, base - h * 0.2, 0, base); g.addColorStop(0, '#8a5f38'); g.addColorStop(1, '#3f2814');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.24, base); ctx.bezierCurveTo(-w * 0.24, base - h * 0.16, -w * 0.12, base - h * 0.22, 0, base - h * 0.2); ctx.bezierCurveTo(w * 0.12, base - h * 0.22, w * 0.24, base - h * 0.14, w * 0.22, base); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)'; ctx.lineWidth = lw(0.01); ctx.stroke();
''' + s[b:]
rep("name: { ko: '물가 나무뿌리 다발', en: 'Bank Root Tangle', ja: '岸辺の木の根' }", "name: { ko: '잔뿌리 덤불 (뿌리 뭉치)', en: 'Fine Root Tangle', ja: '細根の茂み（根株）' }")
rep("desc: { ko: '둑에서 물속으로 늘어진 가는 뿌리 · 작은 물고기가 사이에 숨어요', en: 'Fine roots trailing from the bank into the water · small fish hide among them', ja: '岸から水中に垂れる細い根・小魚が間に隠れる' }",
    "desc: { ko: '물가에서 씻겨 나온 뿌리 뭉치 · 가는 뿌리 사이에 작은 물고기가 숨어요', en: 'A root wad washed out of the bank · small fish hide among the fine roots', ja: '岸から洗い出された根株・細い根の間に小魚が隠れる' }")
rep("bio_roots: [12, 20, 7]", "bio_roots: [16, 18, 9]")
# the bent reed leans less so it stays inside the glass
rep("[0.36, 0.5, 0.22, 1], [-0.4, 0.42, -0.2, 0]]", "[0.34, 0.5, 0.1, 1], [-0.38, 0.42, -0.1, 0]]")
open(P, 'w', encoding='utf-8').write(s); print('ok')
