p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# ---- heater 29
rep("""        { id: 'heater_27', name: { ko: '자동 히터 27°C (열대어/치료)', en: 'Auto Heater 27°C (Tropical)', ja: 'オートヒーター 27°C（熱帯魚）' }, target: 27, watts: 100, cooling: false },""","""        { id: 'heater_27', name: { ko: '자동 히터 27°C (열대어/치료)', en: 'Auto Heater 27°C (Tropical)', ja: 'オートヒーター 27°C（熱帯魚）' }, target: 27, watts: 100, cooling: false },
        { id: 'heater_29', name: { ko: '자동 히터 29°C (디스커스·고수온)', en: 'Auto Heater 29°C (Discus / warm)', ja: 'オートヒーター 29°C（ディスカス・高水温）' }, target: 29, watts: 150, cooling: false },""")

# ---- new species
new_sp = """        { id: 'tr_guppy_fancy', cat: 'tropical', shape: 'guppy', name: { ko: '막구피 (혼합 팬시 구피)', en: 'Mixed Fancy Guppy', ja: 'ミックスグッピー（雑種）' }, sizeCm: 4.5, bioLoad: 1.4, temp: [20, 29], ph: [6.5, 8.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#cbd5e1', finColor: '#f97316', tail: 'grass' },
        { id: 'tr_ram_electric_blue', cat: 'tropical', shape: 'angel', name: { ko: '일렉트릭 블루 람', en: 'Electric Blue Ram', ja: 'エレクトリックブルー・ラミレジィ' }, sizeCm: 6.0, bioLoad: 1.9, temp: [26, 30], ph: [5.5, 7.0], flowPref: 'low', diet: 'omnivore', schooling: false, color: '#2563eb', finColor: '#60a5fa' },
        { id: 'tr_betta_albimarginata', cat: 'tropical', shape: 'betta', name: { ko: '와일드 베타 알비마르기나타 (마우스브리더)', en: 'Wild Betta albimarginata (mouthbrooder)', ja: 'ワイルドベタ・アルビマルギナータ（マウスブルーダー）' }, sizeCm: 4.5, bioLoad: 1.3, temp: [22, 27], ph: [5.0, 6.8], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#b45309', finColor: '#7c2d12', prof: { tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.65, dorsalLong: false, analLong: true } },
        { id: 'tr_silver_arowana', cat: 'tropical', shape: 'arowana', name: { ko: '실버 아로와나', en: 'Silver Arowana', ja: 'シルバーアロワナ' }, sizeCm: 90.0, bioLoad: 30.0, temp: [24, 30], ph: [6.0, 7.5], flowPref: 'low_med', diet: 'carnivore', schooling: false, color: '#e2e8f0', finColor: '#94a3b8' },
        { id: 'tr_motoro_ray', cat: 'tropical', shape: 'stingray', name: { ko: '모토로 가오리 (담수 가오리)', en: 'Motoro Stingray', ja: 'モトロ（淡水エイ）' }, sizeCm: 45.0, bioLoad: 22.0, temp: [24, 30], ph: [6.0, 7.5], flowPref: 'low', diet: 'carnivore', schooling: false, color: '#6b4a2e', finColor: '#f59e0b' },
"""
anchor="        { id: 'tr_guppy', cat: 'tropical', shape: 'guppy',"
i0=s.index(anchor); s=s[:i0]+new_sp+s[i0:]

# ---- drawing: arowana profile + big scales, stingray
rep("""        snakehead:  { depth: 0.21, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.3, anal: 0.3, dorsalLong: true, analLong: true }""","""        snakehead:  { depth: 0.21, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.3, anal: 0.3, dorsalLong: true, analLong: true },
        arowana:    { depth: 0.24, belly: 0.95, tail: 'round', tailLen: 0.17, dorsal: 0.42, anal: 0.55, dorsalLong: true, analLong: true, bigMouth: true, barbels: true, flatBelly: true }""")
rep("        tr_endlers_guppy: 'endler',","        tr_endlers_guppy: 'endler', tr_ram_electric_blue: 'ram', tr_silver_arowana: 'scales_big',")
rep("""          case 'tuxedo': {""","""          case 'scales_big': {      // arowana: large shiny scales in rows
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)'; ctx.lineWidth = Math.max(0.6, L * 0.006);
            for (let r = -2; r <= 2; r++) for (let c = 0; c < 9; c++) { ctx.beginPath(); ctx.arc(pX + (0.12 + c * 0.085 + (r % 2 ? 0.04 : 0)) * L, r * D * 0.18, L * 0.045, -1.2, 1.2); ctx.stroke(); }
            break;
          }
          case 'tuxedo': {""")
rep("""        else if (shape === 'pleco') drawSuckerCat(ctx, sp, w, h, phase);""","""        else if (shape === 'pleco') drawSuckerCat(ctx, sp, w, h, phase);
        else if (shape === 'stingray') drawStingray(ctx, sp, w, h, phase);""")
rep("""      function drawFishEye(ctx, x, y, r, ring) {""","""      // freshwater stingray, side view: a flat disc with a rippling edge, eye bumps on top, orange ocelli and a whip tail
      function drawStingray(ctx, sp, w, h, phase) {
        const L = Math.max(6, Math.min(w / 1.7, h / 0.45));
        const body = sp.color || '#6b4a2e', spot = sp.finColor || '#f59e0b';
        const T = 0.09 * L, rip = Math.sin(phase) * 0.012 * L;
        ctx.translate(0.3 * L, 0);
        // tail
        ctx.strokeStyle = shade(body, -0.25, 0.95); ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1, 0.03 * L); ctx.beginPath(); ctx.moveTo(-0.45 * L, 0.02 * L); ctx.quadraticCurveTo(-0.8 * L, 0.03 * L + rip, -1.15 * L, -0.01 * L); ctx.stroke();
        ctx.lineWidth = Math.max(0.7, 0.012 * L); ctx.beginPath(); ctx.moveTo(-0.7 * L, 0.0); ctx.lineTo(-0.82 * L, -0.03 * L); ctx.stroke();   // barb
        // disc
        ctx.beginPath();
        ctx.moveTo(0.52 * L, 0.02 * L);
        ctx.bezierCurveTo(0.45 * L, -T * 1.2, -0.3 * L, -T * 1.3 + rip, -0.52 * L, 0.0);
        ctx.bezierCurveTo(-0.3 * L, T * 0.55, 0.3 * L, T * 0.6 - rip, 0.52 * L, 0.02 * L);
        const g = ctx.createLinearGradient(0, -T, 0, T * 0.6);
        g.addColorStop(0, shade(body, 0.15)); g.addColorStop(0.75, body); g.addColorStop(1, '#f5efe6');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = shade(body, -0.45, 0.6); ctx.lineWidth = Math.max(0.5, L * 0.006); ctx.stroke();
        // ocelli along the top
        for (let i = 0; i < 9; i++) {
          const x = (-0.4 + i * 0.1) * L, y = -T * (0.55 + 0.35 * Math.sin((i / 8) * Math.PI));
          ctx.fillStyle = 'rgba(20, 12, 6, 0.75)'; ctx.beginPath(); ctx.ellipse(x, y, 0.035 * L, 0.018 * L, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = spot; ctx.beginPath(); ctx.ellipse(x, y, 0.022 * L, 0.011 * L, 0, 0, Math.PI * 2); ctx.fill();
        }
        // eye bumps & spiracles on top, toward the front
        drawFishEye(ctx, 0.26 * L, -T * 0.95, Math.max(0.8, L * 0.02), shade(body, 0.3));
      }

      function drawFishEye(ctx, x, y, r, ring) {""")
rep("""        snakehead: 0.1, shrimp: 0.15,""","""        snakehead: 0.1, stingray: 0.02, shrimp: 0.15,""")
rep("""        crayfish: 'crawler', snail: 'snail', axolotl: 'walker', turtle: 'turtle'""","""        crayfish: 'crawler', snail: 'snail', axolotl: 'walker', turtle: 'turtle', stingray: 'sifter'""")
# breeding
rep("""        if (sh === 'betta' || sh === 'gourami') return { mode: 'bubble',""","""        if (id === 'tr_betta_albimarginata') return { mode: 'mouth', period: 30, brood: [8, 20], surv: 0.5, cap: 20 };   // wild mouthbrooding betta: the male carries the eggs
        if (id === 'tr_silver_arowana' || id === 'tr_motoro_ray') return { mode: 'none', why: L('수 미터 규모의 전용 수조와 전문 브리딩이 필요해 일반 어항에서는 다루지 않아요', 'needs a huge dedicated tank and specialist breeding, so it is not simulated here', '数メートル級の専用水槽と専門的な繁殖が必要なため扱いません') };
        if (sh === 'betta' || sh === 'gourami') return { mode: 'bubble',""")
# sex look for the wild betta: males brighter with white edges, females plainer — the betta branch already handles shape; nothing else needed
open(p,'w').write(s)
print('ok')
