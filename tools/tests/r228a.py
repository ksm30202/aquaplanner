p='/home/user/aquaplanner/index.html'
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
# catalogue entries
anc="        { id: 'dw_arch', cat: 'wood',"
i=s.index(anc); j=s.index('\n',i)
s=s[:j+1]+"""        { id: 'dw_redmoor', cat: 'wood', name: { ko: '레드무어 우드 (잔가지 덤불)', en: 'Red Moor Wood', ja: 'レッドムーアウッド' }, volL: 1.0, phDelta: -0.1, w: 0.26, h: 0.32, desc: { ko: '붉은갈색 가는 가지가 덤불처럼 뒤엉켜 뻗음 · 처음엔 갈색 물이 우러남', en: 'Fine red-brown twigs in a tangled bush · leaches tannins at first', ja: '赤褐色の細枝が茂みのように絡む・初めはアク抜きが必要' } },
        { id: 'dw_manzanita', cat: 'wood', name: { ko: '만자니타 브랜치 (나무형)', en: 'Manzanita Branch', ja: 'マンザニータ' }, volL: 1.2, phDelta: -0.05, w: 0.26, h: 0.36, desc: { ko: '매끈한 적갈색 줄기가 갈라져 나무 모양 수관을 이룸 · 단단하고 물이 덜 우러남', en: 'Smooth red-brown limbs forking into a tree crown · hard, little tannin', ja: '滑らかな赤褐色の枝が樹形をつくる・硬くアクが少ない' } },
        { id: 'dw_cholla', cat: 'wood', name: { ko: '콜라 우드 (선인장 목질)', en: 'Cholla Wood', ja: 'チョーヤウッド' }, volL: 0.3, phDelta: -0.05, w: 0.2, h: 0.07, desc: { ko: '구멍 뚫린 속 빈 막대 · 새우·플레코가 갉고 숨는 자리', en: 'Hollow holey tube · shrimp and plecos graze and hide in it', ja: '穴の開いた中空の枝・エビやプレコの隠れ家とエサ場' } },
"""+s[j+1:]
anc="        { id: 'st_slate', cat: 'stone',"
i=s.index(anc); j=s.index('\n',i)
s=s[:j+1]+"""        { id: 'st_petrified', cat: 'stone', name: { ko: '규화목 (목화석)', en: 'Petrified Wood Stone', ja: '珪化木' }, volL: 1.8, phDelta: 0.05, w: 0.15, h: 0.22, desc: { ko: '나무결이 그대로 굳은 붉은갈색 돌 · 유목과 잘 어울림', en: 'Red-brown stone with fossil wood grain · pairs well with driftwood', ja: '木目が残る赤褐色の石・流木とよく合う' } },
"""+s[j+1:]
rep("dw_root: [23, 22.6, 16], dw_arch: [23, 21, 12],","dw_root: [23, 22.6, 16], dw_arch: [23, 21, 12], dw_redmoor: [20, 24.6, 14], dw_manzanita: [20, 27.7, 14], dw_cholla: [16, 5.6, 5],")
rep("st_slate: [14, 6, 10],","st_slate: [14, 6, 10], st_petrified: [10, 14.7, 8],")
rep("dw_mangrove: [-0.03, 0.0] };","dw_mangrove: [-0.03, 0.0], dw_redmoor: [0.02, -0.05], dw_manzanita: [0.0, -0.08] };")
rep("'dw_root', 'dw_mangrove']);","'dw_root', 'dw_mangrove', 'dw_cholla']);")
# drawings
rep("""        } else if (id === 'dw_arch') {
          contactShadow(ctx, w, h);""","""        } else if (id === 'dw_redmoor') {
          contactShadow(ctx, w, h);
          // a low knot of root that bursts into many fine, wiry twigs: a tangled red-brown bush, wider than it is solid
          const RM = { base: '#8e3b22', light: 'rgba(214, 112, 72, 0.6)', dark: 'rgba(70, 18, 8, 0.65)' };
          roots(0, w * 0.13, [[-0.16, 0.5], [0.15, 0.45]], RM);
          [[-0.03, -2.55, 0.5], [0.0, -1.95, 0.56], [0.03, -1.35, 0.5], [-0.02, -2.95, 0.36], [0.02, -0.95, 0.38], [0.0, -1.6, 0.42]].forEach(([x, a, l]) => {
            grow(x * w, base - h * 0.06, a + (rnd() - 0.5) * 0.2, h * l, w * 0.03, 2, RM, { kids: 3, n: 8, kink: 0.55, end: 0.25 });
          });
          woodLimb(ctx, curvePts(0, base, -0.02 * w, base - h * 0.06, 0.01 * w, base - h * 0.12, 4), w * 0.1, w * 0.05, RM, detail, 1, { end: 'open', flare: 2 });
        } else if (id === 'dw_manzanita') {
          contactShadow(ctx, w, h);
          // a little tree: one smooth trunk that forks twice into a rounded crown of sinuous, polished limbs
          const MZ = { base: '#9c4a2a', light: 'rgba(236, 150, 104, 0.66)', dark: 'rgba(78, 24, 10, 0.6)' };
          roots(0, w * 0.15, [[-0.22, 0.5], [0.2, 0.45], [0.08, 0.35]], MZ);
          const TK = curvePts(0, base, -0.05 * w, 0.12 * h, 0.02 * w, -0.06 * h, 9);
          const top = TK[9];
          [[-2.35, 0.4, 0.05], [-1.85, 0.42, 0.055], [-1.25, 0.38, 0.05], [-0.8, 0.3, 0.038]].forEach(([a, l, wd]) => {
            grow(top[0], top[1], a + (rnd() - 0.5) * 0.15, h * l, w * wd, 2, MZ, { kids: 2, n: 8, kink: 0.32, end: 0.3 });
          });
          grow(TK[4][0], TK[4][1], -2.7, h * 0.24, w * 0.035, 1, MZ, { kids: 2, n: 7, kink: 0.3, turn: 0.5 });
          woodLimb(ctx, TK, w * 0.1, w * 0.07, MZ, detail, 0.4, { end: 'open', flare: 2.5 });
        } else if (id === 'dw_cholla') {
          contactShadow(ctx, w, h);
          // a hollow cactus skeleton lying on the sand: a pale woody tube netted with lozenge-shaped holes, open at both ends
          const L = curvePts(-0.46 * w, base - h * 0.42, 0.0, base - h * 0.62, 0.46 * w, base - h * 0.44, 12), R = h * 0.4;
          const side = (sg) => L.map((p, i) => { const q = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * R * sg, p[1] + dx / l * R * sg]; });
          const A = side(1), B = side(-1);
          const tube = () => { ctx.beginPath(); A.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]); ctx.closePath(); };
          const g = ctx.createLinearGradient(0, base - h * 0.95, 0, base);
          g.addColorStop(0, '#e2c08c'); g.addColorStop(0.45, '#b98a52'); g.addColorStop(1, '#6e4a24');
          tube(); ctx.fillStyle = g; ctx.fill();
          ctx.save(); tube(); ctx.clip();
          const n = L.length - 1;
          for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) {
            const t = (k + 0.5 + (row % 2) * 0.5) / 9.5, f = t * n, i0 = Math.min(n - 1, Math.floor(f)), u = f - i0;
            const cx = L[i0][0] + (L[i0 + 1][0] - L[i0][0]) * u, cy = L[i0][1] + (L[i0 + 1][1] - L[i0][1]) * u + (row - 1) * R * 0.62;
            const hw = w * (0.018 + rnd() * 0.01), hh = R * (0.2 + rnd() * 0.08) * (row === 1 ? 1 : 0.75);
            ctx.beginPath(); ctx.moveTo(cx - hw, cy); ctx.quadraticCurveTo(cx, cy - hh * 1.2, cx + hw, cy); ctx.quadraticCurveTo(cx, cy + hh * 1.2, cx - hw, cy); ctx.closePath();
            ctx.fillStyle = 'rgba(38, 20, 6, 0.85)'; ctx.fill();
            ctx.strokeStyle = 'rgba(255, 230, 186, 0.35)'; ctx.lineWidth = Math.max(0.4, w * 0.004); ctx.stroke();
          }
          ctx.strokeStyle = 'rgba(90, 58, 24, 0.4)'; ctx.lineWidth = Math.max(0.4, w * 0.004);
          for (let k = 0; k < 5; k++) { const sg = (k - 2) * 0.3; ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + sg * R) : ctx.moveTo(x, y + sg * R))); ctx.stroke(); }
          ctx.restore();
          [[L[0], A[0], B[0]], [L[n], A[n], B[n]]].forEach(([c, a, b]) => {
            const ry = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2;
            ctx.beginPath(); ctx.ellipse(c[0], c[1], ry * 0.38, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#c9a26c'; ctx.fill();
            ctx.beginPath(); ctx.ellipse(c[0], c[1], ry * 0.26, ry * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = '#1e1005'; ctx.fill();
          });
        } else if (id === 'dw_arch') {
          contactShadow(ctx, w, h);""")
rep("""        } else if (id === 'st_white') {""","""        } else if (id === 'st_petrified') {
          drawRock(ctx, rnd, w, h, {
            base: '#8a4a2c', light: '#d49466', dark: '#38170a', sharp: 0.8, n: 11, jitter: 0.26, flat: 0.86, cracks: 2,
            texture: (c, r, ww, hh) => {
              // the grain of the wood it once was: long wavy lines running up the stone, with bands of ochre and dark red between
              for (let i = 0; i < 11; i++) {
                const x = -ww * 0.48 + i * ww * 0.096 + (r() - 0.5) * ww * 0.03, ph = r() * 6;
                c.strokeStyle = i % 3 === 0 ? 'rgba(244, 196, 140, 0.4)' : (i % 3 === 1 ? 'rgba(40, 12, 4, 0.42)' : 'rgba(150, 60, 30, 0.45)');
                c.lineWidth = Math.max(0.6, ww * (i % 3 === 2 ? 0.03 : 0.012));
                c.beginPath();
                for (let k = 0; k <= 10; k++) { const y = hh * 0.5 - k * hh * 0.1, xx = x + Math.sin(k * 0.8 + ph) * ww * 0.018; k ? c.lineTo(xx, y) : c.moveTo(xx, y); }
                c.stroke();
              }
              c.fillStyle = 'rgba(30, 10, 4, 0.5)';
              for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse((r() - 0.5) * ww * 0.5, (r() - 0.6) * hh * 0.6, ww * 0.03, hh * 0.05, 0, 0, Math.PI * 2); c.fill(); }   // knots
            }
          });
        } else if (id === 'st_white') {""")
open(p,'w',encoding='utf-8').write(s)
print('ok')
