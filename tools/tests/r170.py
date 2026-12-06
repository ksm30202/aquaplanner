# r170: biotope materials — leaves, twigs, roots, cones, pods, gravel, cobbles, pebbles, coconut hide, dry reeds
P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# 1) catalog entries
items = r'''
        { id: 'bio_catappa', cat: 'bio', tint: 1, name: { ko: '알몬드 잎 (카타파 잎)', en: 'Catappa (Indian Almond) Leaves', ja: 'マジックリーフ（アーモンドの葉）' }, volL: 0.05, phDelta: -0.1, w: 0.12, h: 0.05, desc: { ko: '물을 연한 갈색으로 물들이고 pH를 조금 낮춰요 · 새우·베타 수조의 단골', en: 'Tints the water amber and lowers pH slightly · a staple for shrimp and bettas', ja: '水を薄茶色に染めてpHを少し下げる・エビやベタの定番' } },
        { id: 'bio_leaf_litter', cat: 'bio', tint: 1.5, name: { ko: '참나무 낙엽 더미', en: 'Oak Leaf Litter', ja: 'ナラの落ち葉' }, volL: 0.15, phDelta: -0.15, w: 0.2, h: 0.06, desc: { ko: '바닥에 쌓인 낙엽층 · 치어와 새우의 은신처, 블랙워터 비오톱의 기본', en: 'A layer of fallen leaves · cover for fry and shrimp, the base of a blackwater biotope', ja: '底に積もる落ち葉の層・稚魚やエビの隠れ家、ブラックウォーターの基本' } },
        { id: 'bio_twigs', cat: 'bio', name: { ko: '잔가지 묶음', en: 'Twig Bundle', ja: '小枝の束' }, volL: 0.2, phDelta: -0.05, w: 0.22, h: 0.12, desc: { ko: '물에 떨어진 가는 나뭇가지 · 강가·둠벙 바닥의 느낌', en: 'Thin fallen branches · the look of a riverbank or pond floor', ja: '水に落ちた細い枝・川岸やため池の底の雰囲気' } },
        { id: 'bio_roots', cat: 'bio', name: { ko: '물가 나무뿌리 다발', en: 'Bank Root Tangle', ja: '岸辺の木の根' }, volL: 0.4, phDelta: -0.1, w: 0.16, h: 0.26, desc: { ko: '둑에서 물속으로 늘어진 가는 뿌리 · 작은 물고기가 사이에 숨어요', en: 'Fine roots trailing from the bank into the water · small fish hide among them', ja: '岸から水中に垂れる細い根・小魚が間に隠れる' } },
        { id: 'bio_alder_cones', cat: 'bio', tint: 0.8, name: { ko: '오리나무 열매 (알더콘)', en: 'Alder Cones', ja: 'ヤシャブシの実（アルダーコーン）' }, volL: 0.02, phDelta: -0.1, w: 0.08, h: 0.035, desc: { ko: '작은 솔방울 모양 열매 · 타닌이 나와 새우항에 좋아요', en: 'Tiny cone-like fruits · release tannins, good for shrimp tanks', ja: '小さな松かさ状の実・タンニンが出てエビ水槽向き' } },
        { id: 'bio_seed_pods', cat: 'bio', tint: 0.4, name: { ko: '씨앗 꼬투리 (보타니컬)', en: 'Seed Pods (Botanicals)', ja: '種のさや（ボタニカル）' }, volL: 0.08, phDelta: -0.05, w: 0.12, h: 0.055, desc: { ko: '배 모양의 마른 꼬투리 · 아피스토·새우가 안에 들어가요', en: 'Dry boat-shaped pods · apistos and shrimp crawl inside', ja: '舟形の乾いたさや・アピストやエビが中に入る' } },
        { id: 'bio_gravel_pile', cat: 'bio', name: { ko: '자갈 무더기', en: 'Gravel Heap', ja: '砂利の山' }, volL: 0.5, phDelta: 0.0, w: 0.2, h: 0.055, desc: { ko: '굵고 잔 자갈이 섞여 쌓인 여울 바닥', en: 'Mixed coarse and fine gravel, like a riffle bed', ja: '大小の砂利が混ざった瀬の底' } },
        { id: 'bio_cobble', cat: 'bio', name: { ko: '호박돌 (큰 강돌)', en: 'River Cobbles', ja: '玉石（大きな川石）' }, volL: 1.4, phDelta: 0.05, w: 0.17, h: 0.13, desc: { ko: '물살에 닳은 크고 둥근 돌 · 계류 물고기가 뒤에서 쉬어요', en: 'Large water-worn stones · stream fish rest behind them', ja: '流れに磨かれた大きな丸石・渓流魚が陰で休む' } },
        { id: 'bio_pebbles', cat: 'bio', name: { ko: '흩뿌린 조약돌', en: 'Scattered Pebbles', ja: '散らした小石' }, volL: 0.15, phDelta: 0.0, w: 0.24, h: 0.035, desc: { ko: '모래 위에 드문드문 놓인 작은 돌 · 여백을 자연스럽게', en: 'Small stones dotted over the sand · breaks up open floor naturally', ja: '砂の上にまばらな小石・空いた底を自然に' } },
        { id: 'bio_coconut', cat: 'bio', name: { ko: '코코넛 껍질 은신처', en: 'Coconut Shell Cave', ja: 'ココナッツシェルター' }, volL: 0.5, phDelta: -0.05, w: 0.13, h: 0.09, desc: { ko: '반으로 자른 코코넛 껍질 · 아피스토·안시의 산란 동굴', en: 'Half a coconut shell · a spawning cave for apistos and plecos', ja: '半分に割ったヤシ殻・アピストやプレコの産卵洞窟' } },
        { id: 'bio_reed', cat: 'bio', name: { ko: '마른 갈대 줄기', en: 'Dry Reed Stems', ja: '枯れたヨシの茎' }, volL: 0.15, phDelta: 0.0, w: 0.1, h: 0.36, desc: { ko: '겨울 둠벙의 꺾인 갈대 · 송사리·붕어 수조의 배경', en: 'Broken winter reeds of a pond · a backdrop for ricefish and crucian carp', ja: '冬のため池の折れたヨシ・メダカやフナ水槽の背景' } },
'''
a = "        { id: 'tt_float_dock', cat: 'turtle',"
rep(a, items.lstrip('\n') + a)

# 2) real sizes (cm)
a = "        dc_shrimp_tube: [8, 5, 5], dc_pleco_cave: [10, 6, 8], dc_ruin_arch: [12, 12, 6], dc_moss_ball: [7, 7, 7],"
rep(a, a + "\n        bio_catappa: [10, 3, 7], bio_leaf_litter: [16, 4, 10], bio_twigs: [18, 8, 8], bio_roots: [12, 20, 7], bio_alder_cones: [6, 2.2, 5], bio_seed_pods: [9, 3.6, 5], bio_gravel_pile: [16, 4, 10], bio_cobble: [14, 9.5, 11], bio_pebbles: [20, 2.4, 10], bio_coconut: [10, 6.5, 9], bio_reed: [8, 28, 5],")

# 3) caves; loose litter is not something plants are tied to
rep("const CAVE_IDS = new Set(['tt_hide', 'dw_log',", "const CAVE_IDS = new Set(['bio_coconut', 'tt_hide', 'dw_log',")
rep("noTie: def.id === 'dc_moss_ball'", "noTie: def.id === 'dc_moss_ball' || def.id.startsWith('bio_')")

# 4) category in the catalog filter
a = "            { id: 'decor', label: `🏺 ${L('장식', 'Decor', '装飾')} (${lc('decor')})` },"
rep(a, a + "\n            { id: 'bio', label: `🍂 ${L('비오톱 재료', 'Biotope materials', 'ビオトープ素材')} (${lc('bio')})` },")
rep("L('유목·돌·장식 전체', 'All wood, stone & decor', '流木・石・装飾すべて')", "L('유목·돌·장식·비오톱 전체', 'All wood, stone, decor & biotope', '流木・石・装飾・ビオトープすべて')")

# 5) drawings
draw = r'''        } else if (id.startsWith('bio_')) {
          drawBiotopeItem(ctx, id, w, h, base, rnd);
'''
a = "        } else if (id === 'dc_ruin_arch') {\n          contactShadow(ctx, w, h);"
rep(a, draw + a)

fn = r'''      // 🍂 biotope materials: things that lie on the floor of a real stream, pond or flooded forest
      function drawBiotopeItem(ctx, id, w, h, base, rnd) {
        const lw = (k) => Math.max(0.5, w * k);
        const pebble = (cx, cy, RX, RY, c) => {
          const rot = (rnd() - 0.5) * 0.4, ph = rnd() * 6, N = 14, P = [];
          for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = 1 + 0.07 * Math.sin(a * 2 + ph) + 0.05 * Math.sin(a * 3 + ph * 2); const ex = Math.cos(a) * RX * q, ey = Math.sin(a) * RY * q * (Math.sin(a) > 0 ? 0.8 : 1); P.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot)]); }
          const trace = () => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const p = P[i % N], q = P[(i + 1) % N], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); } ctx.closePath(); };
          const g = ctx.createRadialGradient(cx - RX * 0.35, cy - RY * 0.5, 0, cx, cy, RX * 1.1);
          g.addColorStop(0, shade(c, 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.5));
          trace(); ctx.fillStyle = g; ctx.fill();
          if (RX > 3) { ctx.save(); trace(); ctx.clip(); for (let i = 0; i < Math.min(30, RX); i++) { ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.2)'; ctx.beginPath(); ctx.arc(cx + (rnd() - 0.5) * RX * 2, cy + (rnd() - 0.5) * RY * 2, Math.max(0.4, RX * 0.04 * rnd()), 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(cx - RX * 0.3, cy - RY * 0.45, RX * 0.35, RY * 0.16, rot - 0.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
          trace(); ctx.strokeStyle = shade(c, -0.65, 0.5); ctx.lineWidth = lw(0.006); ctx.stroke();
        };
        // a dead leaf seen a little from the side: pointed oval, midrib and a few side veins; `lobed` gives an oak outline
        const leaf = (cx, cy, len, wid, rot, c, lobed) => {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
          ctx.beginPath(); ctx.moveTo(-len / 2, 0);
          const N = lobed ? 8 : 2;
          for (let side = -1; side <= 1; side += 2) {
            for (let i = 1; i <= N; i++) { const t = side < 0 ? i / N : 1 - i / N, x = -len / 2 + len * t, prof = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * (0.75 + 0.25 * t), lob = lobed ? (i % 2 ? 1 : 0.62) : 1;
              const px = -len / 2 + len * (side < 0 ? (i - 0.5) / N : 1 - (i - 0.5) / N), pprof = Math.sin(Math.PI * Math.min(1, Math.max(0, (px + len / 2) / len)));
              ctx.quadraticCurveTo(px, side * wid / 2 * pprof * (lobed ? 1.15 : 1.25), x, side * wid / 2 * prof * lob * (i === N ? 0 : 1)); }
          }
          ctx.closePath();
          const g = ctx.createLinearGradient(0, -wid / 2, 0, wid / 2); g.addColorStop(0, shade(c, 0.28)); g.addColorStop(1, shade(c, -0.35));
          ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(c, -0.6, 0.7); ctx.lineWidth = lw(0.005); ctx.stroke();
          if (len > 6) { ctx.strokeStyle = shade(c, -0.5, 0.75); ctx.lineWidth = lw(0.006); ctx.beginPath(); ctx.moveTo(-len / 2 - len * 0.08, 0); ctx.lineTo(len / 2, 0);
            for (let i = 1; i < 5; i++) { const x = -len / 2 + len * i / 5.5, r = wid * 0.3 * Math.sin(Math.PI * i / 5.5); ctx.moveTo(x, 0); ctx.lineTo(x + len * 0.08, -r); ctx.moveTo(x, 0); ctx.lineTo(x + len * 0.08, r); } ctx.stroke(); }
          ctx.restore();
        };
        // a thin dry stick with a couple of side shoots
        const twig = (x1, y1, x2, y2, t, c, shoots = 2) => {
          const mx = (x1 + x2) / 2 + (rnd() - 0.5) * w * 0.05, my = (y1 + y2) / 2 + (rnd() - 0.5) * h * 0.12;
          ctx.lineCap = 'round'; ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + lw(0.008); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
          ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
          ctx.strokeStyle = shade(c, 0.35, 0.6); ctx.lineWidth = Math.max(0.4, t * 0.3); ctx.beginPath(); ctx.moveTo(x1, y1 - t * 0.25); ctx.quadraticCurveTo(mx, my - t * 0.25, x2, y2 - t * 0.25); ctx.stroke();
          for (let i = 0; i < shoots; i++) { const k = 0.3 + rnd() * 0.5, bx = x1 + (x2 - x1) * k, by = (1 - k) * (1 - k) * y1 + 2 * (1 - k) * k * my + k * k * y2, L2 = Math.hypot(x2 - x1, y2 - y1) * (0.18 + rnd() * 0.2), a = Math.atan2(y2 - y1, x2 - x1) + (rnd() > 0.5 ? -1 : 1) * (0.5 + rnd() * 0.5);
            ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, t * 0.55); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * L2, Math.min(base, by + Math.sin(a) * L2)); ctx.stroke(); }
        };
        const BROWN = ['#8a5a2b', '#a06a35', '#6f4423', '#b07a3c', '#7b4a22', '#94663a', '#5e3a1c'], GREY = ['#8b8f94', '#7c6f64', '#a3a7ab', '#6f7a80', '#9a8f84', '#b0b4b8', '#8a7a66'];
        contactShadow(ctx, w, h);
        if (id === 'bio_catappa') {   // two big leaves lying flat, one curled up at the tip
          leaf(-w * 0.14, base - h * 0.2, w * 0.62, h * 0.52, -0.06, '#7b4a22');
          leaf(w * 0.16, base - h * 0.42, w * 0.58, h * 0.5, 0.16, '#9a6230');
        } else if (id === 'bio_leaf_litter') {
          for (let i = 0; i < 16; i++) { const x = (rnd() - 0.5) * w * 0.82, up = rnd() * h * 0.62 * (1 - Math.abs(x) / (w * 0.5)); leaf(x, base - h * 0.1 - up, w * (0.2 + rnd() * 0.1), h * (0.3 + rnd() * 0.16), (rnd() - 0.5) * 1.1, BROWN[i % BROWN.length], i % 3 !== 2); }
        } else if (id === 'bio_twigs') {
          const t = Math.max(1, w * 0.022);
          twig(-w * 0.46, base - h * 0.08, w * 0.4, base - h * 0.55, t * 1.3, '#7a5230', 3);
          twig(-w * 0.3, base - h * 0.62, w * 0.46, base - h * 0.06, t, '#8d6238', 2);
          twig(-w * 0.12, base - h * 0.04, w * 0.1, base - h * 0.9, t * 0.8, '#6a4526', 2);
          twig(-w * 0.44, base - h * 0.3, w * 0.2, base - h * 0.02, t * 0.7, '#96704a', 1);
        } else if (id === 'bio_roots') {   // a stub of bank wood at the top with fine roots trailing down to the floor
          const top = base - h * 0.92;
          for (let i = 0; i < 22; i++) { const x0 = (rnd() - 0.5) * w * 0.36, x1 = x0 + (rnd() - 0.5) * w * 0.7, len = h * (0.55 + rnd() * 0.37), c = BROWN[i % BROWN.length];
            ctx.strokeStyle = shade(c, -0.25); ctx.lineWidth = Math.max(0.5, w * (0.012 + rnd() * 0.022)); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x0, top + h * 0.05); ctx.bezierCurveTo(x0 + (rnd() - 0.5) * w * 0.3, top + len * 0.35, x1 + (rnd() - 0.5) * w * 0.3, top + len * 0.7, Math.max(-w * 0.48, Math.min(w * 0.48, x1)), Math.min(base, top + len)); ctx.stroke(); }
          const g = ctx.createLinearGradient(0, top - h * 0.02, 0, top + h * 0.12); g.addColorStop(0, '#8a5f38'); g.addColorStop(1, '#4a2f18');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, top + h * 0.04, w * 0.3, h * 0.06, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)'; ctx.lineWidth = lw(0.008); ctx.stroke();
        } else if (id === 'bio_alder_cones') {
          [[-0.3, 0.02, 0.2], [-0.05, 0, -0.3], [0.2, 0.03, 0.5], [0.36, 0, -0.1], [0.06, 0.34, 0.1]].forEach(([x, up, rot]) => {
            const cx = x * w, RX = w * 0.11, RY = h * 0.3, cy = base - RY - up * h;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
            ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); ctx.fill();
            for (let r = -2; r <= 2; r++) for (let k = -1; k <= 1; k++) { ctx.fillStyle = (r + k) % 2 ? '#6b4526' : '#54351c'; ctx.beginPath(); ctx.ellipse(k * RX * 0.5 + (r % 2 ? RX * 0.25 : 0) - RX * 0.1, r * RY * 0.36, RX * 0.3, RY * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
            ctx.strokeStyle = '#2a190c'; ctx.lineWidth = lw(0.012); ctx.beginPath(); ctx.moveTo(0, -RY); ctx.lineTo(RX * 0.3, -RY * 1.5); ctx.stroke();
            ctx.restore(); });
        } else if (id === 'bio_seed_pods') {
          [[-0.22, 0, 0.56, -0.08, '#7a4f2a'], [0.2, 0.3, 0.5, 0.2, '#93643a'], [0.26, 0, 0.36, 0.05, '#5f3c1e']].forEach(([x, up, len, rot, c]) => {
            const L2 = len * w, D = h * 0.55; ctx.save(); ctx.translate(x * w, base - D * 0.5 - up * h); ctx.rotate(rot);
            ctx.beginPath(); ctx.moveTo(-L2 / 2, -D * 0.3); ctx.quadraticCurveTo(0, D * 1.05, L2 / 2, -D * 0.3); ctx.quadraticCurveTo(0, -D * 0.02, -L2 / 2, -D * 0.3); ctx.closePath();
            const g = ctx.createLinearGradient(0, -D * 0.3, 0, D * 0.5); g.addColorStop(0, shade(c, 0.3)); g.addColorStop(1, shade(c, -0.45)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(c, -0.65); ctx.lineWidth = lw(0.008); ctx.stroke();
            ctx.fillStyle = 'rgba(20, 10, 4, 0.55)'; ctx.beginPath(); ctx.moveTo(-L2 * 0.42, -D * 0.24); ctx.quadraticCurveTo(0, D * 0.28, L2 * 0.42, -D * 0.24); ctx.quadraticCurveTo(0, -D * 0.02, -L2 * 0.42, -D * 0.24); ctx.fill();
            ctx.strokeStyle = shade(c, 0.3, 0.5); ctx.lineWidth = lw(0.004); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * L2 * 0.16, D * 0.1); ctx.lineTo(i * L2 * 0.13, D * 0.42 - Math.abs(i) * D * 0.1); ctx.stroke(); }
            ctx.restore(); });
        } else if (id === 'bio_gravel_pile') {
          for (let i = 0; i < 34; i++) { const x = (rnd() - 0.5) * w * 0.86, top = h * 0.72 * Math.pow(1 - Math.abs(x) / (w * 0.5), 0.8), R = w * (0.022 + rnd() * 0.03); pebble(x, base - R * 0.6 - rnd() * Math.max(0, top - R), R * 1.25, R * 0.9, GREY[i % GREY.length]); }
        } else if (id === 'bio_cobble') {
          pebble(w * 0.2, base - h * 0.26, w * 0.26, h * 0.27, '#7c6f64');
          pebble(-w * 0.14, base - h * 0.42, w * 0.33, h * 0.43, '#8b8f94');
          pebble(w * 0.34, base - h * 0.1, w * 0.1, h * 0.1, '#a3a7ab');
        } else if (id === 'bio_pebbles') {
          for (let i = 0; i < 11; i++) { const x = (i / 10 - 0.5) * w * 0.88 + (rnd() - 0.5) * w * 0.05, R = w * (0.016 + rnd() * 0.022); pebble(x, base - R * 0.62, R * 1.3, Math.min(h * 0.45, R * 0.9), GREY[(i * 3) % GREY.length]); }
        } else if (id === 'bio_coconut') {
          const R = w * 0.44, top = base - h * 0.92;
          ctx.beginPath(); ctx.moveTo(-R, base); ctx.bezierCurveTo(-R, top + h * 0.1, -R * 0.55, top, 0, top); ctx.bezierCurveTo(R * 0.55, top, R, top + h * 0.1, R, base); ctx.closePath();
          const g = ctx.createRadialGradient(-R * 0.3, top + h * 0.25, 0, 0, base - h * 0.3, R * 1.2); g.addColorStop(0, '#9a6b3e'); g.addColorStop(0.6, '#6b4526'); g.addColorStop(1, '#3a2412');
          ctx.fillStyle = g; ctx.fill();
          ctx.save(); ctx.clip(); ctx.lineWidth = lw(0.006);
          for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 2 * R, y = top + rnd() * h * 0.9; ctx.strokeStyle = rnd() > 0.5 ? 'rgba(210, 170, 120, 0.3)' : 'rgba(30, 16, 6, 0.35)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + x * 0.08, y + h * 0.1, x + x * 0.12, y + h * 0.22); ctx.stroke(); }
          ctx.restore();
          ctx.fillStyle = '#120a05'; ctx.beginPath(); ctx.moveTo(-R * 0.36, base); ctx.bezierCurveTo(-R * 0.36, base - h * 0.5, R * 0.36, base - h * 0.5, R * 0.36, base); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-R, base); ctx.bezierCurveTo(-R, top + h * 0.1, -R * 0.55, top, 0, top); ctx.bezierCurveTo(R * 0.55, top, R, top + h * 0.1, R, base); ctx.strokeStyle = 'rgba(25, 14, 6, 0.7)'; ctx.lineWidth = lw(0.012); ctx.stroke();
        } else if (id === 'bio_reed') {
          [[-0.3, 0.86, -0.07, 0], [-0.12, 0.97, 0.03, 0], [0.06, 0.74, 0.1, 1], [0.22, 0.9, -0.03, 0], [0.36, 0.5, 0.22, 1], [-0.4, 0.42, -0.2, 0]].forEach(([x, hh, lean, broken], i) => {
            const c = ['#c9a86a', '#b8935a', '#d6ba80', '#a98550'][i % 4], x0 = x * w, L2 = hh * h * 0.95, t = Math.max(1, w * 0.045), x1 = x0 + Math.sin(lean) * L2, y1 = base - Math.cos(lean) * L2;
            ctx.lineCap = 'butt'; ctx.strokeStyle = shade(c, -0.5); ctx.lineWidth = t + lw(0.012); ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
            const g = ctx.createLinearGradient(x0 - t, 0, x0 + t, 0); g.addColorStop(0, shade(c, 0.3)); g.addColorStop(1, shade(c, -0.25)); ctx.strokeStyle = g; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
            ctx.strokeStyle = shade(c, -0.55, 0.8); ctx.lineWidth = lw(0.012);
            for (let k = 1; k < 5; k++) { const q = k / 5, nx2 = x0 + (x1 - x0) * q, ny2 = base + (y1 - base) * q; ctx.beginPath(); ctx.moveTo(nx2 - t * 0.6, ny2); ctx.lineTo(nx2 + t * 0.6, ny2); ctx.stroke(); }
            if (broken) { const a = lean + 1.9, L3 = h * 0.16; ctx.strokeStyle = c; ctx.lineWidth = t * 0.9; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.sin(a) * L3, y1 - Math.cos(a) * L3); ctx.stroke(); } });
        }
      }
'''
a = "      function drawHardscapeIllustration(ctx, id, w, h, seed = id) {\n"
rep(a, fn + a)

# 6) tannins: leaves, cones and pods stain the water amber
a = '''        ctx.fillStyle = waterGrad;
        ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
        const bgIm = REAL_FX ? realImg(REAL_BG) : null;
        if (bgIm) ctx.drawImage(bgIm, tank.x, tank.y, tank.w, tank.h);'''
rep(a, a + '''
        const tan = tanninLevel();   // leaf litter, alder cones and pods stain the water tea-brown
        if (tan > 0) { ctx.fillStyle = `rgba(${isLit ? '168, 104, 28' : '70, 42, 10'}, ${(0.34 * tan).toFixed(3)})`; ctx.fillRect(tank.x, tank.y, tank.w, tank.h); }''')
a = "      function contactShadow(ctx, w, h) {\n"
rep(a, '''      // 0 … 1: how strongly botanicals stain the water (their amount against the water volume)
      function tanninLevel() {
        let t = 0;
        state.hardscapeItems.forEach(it => { const d = HARDSCAPES.find(x => x.id === it.id); if (d && d.tint) t += d.tint * Math.pow(sizeFactor(it.size), 2); });
        if (!t) return 0;
        const L2 = Math.max(5, (state.computed && state.computed.netL) || 50);
        return Math.min(1, t * 12 / L2);
      }
''' + a)
open(P, 'w', encoding='utf-8').write(s); print('ok')
