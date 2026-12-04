p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
G="cat: 'tropical', shape: 'guppy', sizeCm: 4.5, bioLoad: 1.4, temp: [22, 28], ph: [6.8, 7.8], flowPref: 'low', diet: 'omnivore', schooling: false"
strains=[
 ("tr_guppy_full_black","풀블랙 구피","Full Black Guppy","フルブラックグッピー","#2b3445","#111827","tail: 'solid'"),
 ("tr_guppy_albino_red","알비노 풀레드 구피","Albino Full Red Guppy","アルビノフルレッドグッピー","#fda4af","#f43f5e","tail: 'solid', redEye: true, femaleColor: '#fecdd3'"),
 ("tr_guppy_blue_grass","블루 그라스 구피","Blue Grass Guppy","ブルーグラスグッピー","#b6c2d4","#3b82f6","tail: 'grass'"),
 ("tr_guppy_red_grass","레드 그라스 구피","Red Grass Guppy","レッドグラスグッピー","#d1d5db","#ef4444","tail: 'grass'"),
 ("tr_guppy_yellow_grass","옐로 그라스 구피","Yellow Grass Guppy","イエローグラスグッピー","#e7e5e4","#eab308","tail: 'grass'"),
 ("tr_guppy_blue_mosaic","블루 모자이크 구피","Blue Mosaic Guppy","ブルーモザイクグッピー","#a5b4fc","#2563eb","tail: 'mosaic'"),
 ("tr_guppy_red_mosaic","레드 모자이크 구피","Red Mosaic Guppy","レッドモザイクグッピー","#fecaca","#dc2626","tail: 'mosaic'"),
 ("tr_guppy_tuxedo","하프블랙 레드 (턱시도) 구피","Half Black Red (Tuxedo) Guppy","ハーフブラックレッド（タキシード）グッピー","#e5e7eb","#ef4444","tail: 'solid'"),
 ("tr_guppy_tuxedo_blue","하프블랙 블루 구피","Half Black Blue Guppy","ハーフブラックブルーグッピー","#dbeafe","#3b82f6","tail: 'grass'"),
 ("tr_guppy_cobra","그린 코브라 구피","Green Cobra Guppy","グリーンコブラグッピー","#bef264","#65a30d","tail: 'cobra'"),
 ("tr_guppy_koi","코이 구피","Koi Guppy","コイグッピー","#f8fafc","#ef4444","tail: 'solid', femaleColor: '#f1f5f9'"),
 ("tr_guppy_japan_blue","재팬 블루 구피","Japan Blue Guppy","ジャパンブルーグッピー","#93c5fd","#60a5fa","tail: 'grass'"),
 ("tr_guppy_moscow","모스코 블루 구피","Moscow Blue Guppy","モスコーブルーグッピー","#1e3a8a","#1d4ed8","tail: 'solid'"),
 ("tr_guppy_platinum","플래티넘 화이트 구피","Platinum White Guppy","プラチナホワイトグッピー","#f1f5f9","#e2e8f0","tail: 'solid', femaleColor: '#e2e8f0'"),
 ("tr_guppy_dumbo_red","덤보 이어 레드 구피","Dumbo Ear Red Guppy","ダンボイヤーレッドグッピー","#fecaca","#ef4444","tail: 'solid', dumbo: true"),
 ("tr_guppy_leopard","레오파드 구피","Leopard Guppy","レオパードグッピー","#fde68a","#f59e0b","tail: 'leopard'"),
 ("tr_guppy_monkey_banana","몽키바나나 구피 (골든 글라스벨리 숏바디)","Monkey Banana Guppy (golden glass-belly short body)","モンキーバナナグッピー（ゴールデン・グラスベリー・ショートボディ）","#fde047","#facc15","tail: 'solid', femaleColor: '#fde68a', prof: { depth: 0.33, belly: 1.15, tailLen: 0.4 }"),
 ("tr_guppy_pairi","파이리 구피 (국내 유통명)","Pairi Guppy (Korean trade name)","パイリグッピー（韓国の流通名）","#fb923c","#ef4444","tail: 'solid'"),
]
lines=[]
for i,ko,en,ja,c,f,extra in strains:
    g=G.replace("sizeCm: 4.5","sizeCm: 3.8") if i=="tr_guppy_monkey_banana" else G
    lines.append(f"        {{ id: '{i}', {g.split(', shape')[0]}, shape: 'guppy', name: {{ ko: '{ko}', en: '{en}', ja: '{ja}' }}, {', '.join(g.split(', ')[2:])}, color: '{c}', finColor: '{f}', {extra} }},")
anchor="        { id: 'tr_guppy', cat: 'tropical', shape: 'guppy',"
i0=s.index(anchor); i1=s.index("\n",i0)+1
s=s[:i1]+"\n".join(lines)+"\n"+s[i1:]

# patterns by id
rep("        tr_endlers_guppy: 'endler',","        tr_endlers_guppy: 'endler', tr_guppy_tuxedo: 'tuxedo', tr_guppy_tuxedo_blue: 'tuxedo', tr_guppy_cobra: 'cobra', tr_guppy_koi: 'koi', tr_guppy_monkey_banana: 'glassbelly',\n        tr_guppy_japan_blue: 'metal_blue', tr_guppy_platinum: 'metal_white', tr_guppy_leopard: 'spots_dark', tr_guppy_pairi: 'koi',")
rep("""          case 'endler':""","""          case 'tuxedo': {          // half black: the back half of the body is black
            const tg = ctx.createLinearGradient(pX + 0.62 * L, 0, pX + 0.45 * L, 0);
            tg.addColorStop(0, 'rgba(17, 24, 39, 0)'); tg.addColorStop(1, 'rgba(17, 24, 39, 0.9)');
            ctx.fillStyle = tg; ctx.fillRect(pX - 0.05 * L, -D, 0.7 * L, D * 2);
            break;
          }
          case 'cobra':             // snakeskin: wavy dark bands across the body
            ctx.strokeStyle = 'rgba(20, 40, 12, 0.6)'; ctx.lineWidth = Math.max(0.7, L * 0.018);
            for (let k = 0; k < 9; k++) { const x0 = pX + (0.08 + k * 0.085) * L; ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -D * 0.5 + t * D / 6, x = x0 + Math.sin(t * 1.3 + k) * 0.02 * L; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
            break;
          case 'koi':               // white with a red head patch (koi) / orange flame over the head (pairi)
            ctx.fillStyle = mixColor(sp.finColor || '#ef4444', sp.finColor || '#ef4444', 0, 0.85);
            ctx.beginPath(); ctx.ellipse(0.28 * L, -D * 0.12, 0.2 * L, D * 0.32, -0.2, 0, Math.PI * 2); ctx.fill();
            break;
          case 'glassbelly': {      // see-through lower belly
            const gb = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5);
            gb.addColorStop(0, 'rgba(255, 255, 255, 0)'); gb.addColorStop(1, 'rgba(255, 255, 255, 0.55)');
            ctx.fillStyle = gb; ctx.fillRect(pX, 0, L, D);
            break;
          }
          case 'metal_blue': case 'metal_white': {   // metallic sheen over the front half
            const mg = ctx.createLinearGradient(0.5 * L, 0, -0.1 * L, 0);
            const mc = pat === 'metal_blue' ? '96, 165, 250' : '255, 255, 255';
            mg.addColorStop(0, `rgba(${mc}, 0.7)`); mg.addColorStop(1, `rgba(${mc}, 0)`);
            ctx.fillStyle = mg; ctx.fillRect(-0.1 * L, -D, 0.65 * L, D * 2);
            break;
          }
          case 'endler':""")
# species-level profile overrides (short body etc.)
rep("""        const prof = sp._prof || FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
        const tailH""","""        const prof = sp._prof || (sp.prof ? Object.assign({}, FISH_PROFILES[sp.shape], sp.prof) : null) || FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
        const tailH""")
rep("""        const base = FISH_PROFILES[sh];
        const P = (o) => { T.prof = Object.assign({}, base, o); };""","""        const base = sp.prof ? Object.assign({}, FISH_PROFILES[sh], sp.prof) : FISH_PROFILES[sh];
        const P = (o) => { T.prof = Object.assign({}, base, o); };""")
# females of colour strains keep a hint of their colour
rep("""          if (f) { P({ depth: 0.32, belly: 1.12 + (gravid || 0) * 0.15, tail: 'round', tailLen: 0.26, dorsal: 0.35, anal: 0.25 }); T.color = mixGrey(sp.color, 0.7); T.fin = mixGrey(sp.finColor, 0.6); T.scale = 1.0; T.plain = true; T.marks = { gravid }; }""","""          if (f) { P({ depth: Math.max(0.32, base.depth), belly: 1.12 + (gravid || 0) * 0.15, tail: 'round', tailLen: 0.26, dorsal: 0.35, anal: 0.25 }); T.color = sp.femaleColor || mixGrey(sp.color, 0.7); T.fin = mixGrey(sp.finColor, 0.6); T.scale = 1.0; T.plain = !sp.femaleColor || sp.id !== 'tr_guppy_koi'; T.marks = { gravid }; }""")
# tail markings per strain
rep("""        if (sp.shape === 'guppy' && detail) {
          for (let k = 0; k < 14; k++) {
            ctx.beginPath();
            ctx.arc(-TL * (0.3 + rnd() * 0.6), (rnd() - 0.5) * H * 0.7, Math.max(0.6, L * 0.015), 0, Math.PI * 2);
            ctx.fillStyle = k % 2 ? shade(fin, -0.4, 0.6) : 'rgba(15, 23, 42, 0.45)';
            ctx.fill();
          }
        }""","""        if (sp.shape === 'guppy' && detail && sp.id !== 'kr_medaka') {
          const tl = sp.tail || 'grass';
          if (tl === 'grass' || tl === 'leopard') {          // grass: fine speckles; leopard: bold dark spots
            const big = tl === 'leopard';
            for (let k = 0; k < (big ? 12 : 22); k++) {
              ctx.beginPath();
              ctx.arc(-TL * (0.2 + rnd() * 0.75), (rnd() - 0.5) * H * 0.8, Math.max(0.6, L * (big ? 0.03 : 0.013)), 0, Math.PI * 2);
              ctx.fillStyle = big ? 'rgba(30, 20, 10, 0.75)' : (k % 2 ? shade(fin, -0.45, 0.7) : 'rgba(15, 23, 42, 0.5)');
              ctx.fill();
            }
          } else if (tl === 'mosaic') {                      // mosaic: dark net over the base of the tail
            ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
            for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.ellipse(-TL * (0.15 + rnd() * 0.5), (rnd() - 0.5) * H * 0.6, TL * 0.09, H * 0.06, rnd() * 3, 0, Math.PI * 2); ctx.fill(); }
          } else if (tl === 'cobra') {                       // cobra: wavy stripes across the tail
            ctx.strokeStyle = 'rgba(20, 40, 12, 0.65)'; ctx.lineWidth = Math.max(0.7, L * 0.015);
            for (let k = 0; k < 6; k++) { const x0 = -TL * (0.15 + k * 0.14); ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -H * 0.5 + t * H / 6, x = x0 + Math.sin(t + k) * TL * 0.03; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
          }
          // 'solid': one clean colour
        }""")
# albino red eye, dumbo ears
rep("""        drawFishEye(ctx, ex, ey, er, ring);
        ctx.strokeStyle = shade(body, -0.55, 0.7);""","""        drawFishEye(ctx, ex, ey, er, sp.redEye ? '#fecdd3' : ring);
        if (sp.redEye) { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex + er * 0.08, ey, er * 0.6, 0, Math.PI * 2); ctx.fill(); }   // albino: red eye
        ctx.strokeStyle = shade(body, -0.55, 0.7);""")
rep("""          ctx.beginPath();
          ctx.ellipse(-0.06 * L, 0, 0.08 * L, 0.035 * L, 0, 0, Math.PI * 2);
          ctx.fillStyle = finStyle(0.45);
          ctx.fill();""","""          ctx.beginPath();
          if (sp.dumbo) ctx.ellipse(-0.12 * L, 0.02 * L, 0.17 * L, 0.08 * L, 0, 0, Math.PI * 2);   // dumbo ear: big pectoral fins
          else ctx.ellipse(-0.06 * L, 0, 0.08 * L, 0.035 * L, 0, 0, Math.PI * 2);
          ctx.fillStyle = finStyle(sp.dumbo ? 0.85 : 0.45);
          ctx.fill();""")
rep("""['tr_guppy', 'tr_goldfish'].includes(s.id)""","""(s.id === 'tr_goldfish' || (s.shape === 'guppy' && s.id !== 'kr_medaka' && s.id !== 'tr_endlers_guppy'))""")
open(p,'w').write(s)
print('ok', len(strains))
