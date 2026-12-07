# r181: more plant fixes from the photo check + 19 new plants
import re
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
assert 'pl_rotala_hra' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a))
    s = s.replace(a, b)
def art(pid, new):
    global s
    m = re.search(r"        %s: \{[^\n]*\},\n" % pid, s); assert m, pid
    s = s[:m.start()] + "        %s: %s,\n" % (pid, new) + s[m.end():]
# ---- fixes ----
art('pl_alternanthera', "{ form: 'stem', stems: 4, leafLen: 0.2, leafWid: 0.038, spread: 1.0, stemColor: '#7f1d1d', rib: 'rgba(254, 205, 211, 0.3)', c0: '#5b1a36', c1: '#a8234a' }")
art('pl_echinodorus_ozelot', "{ form: 'rosette', n: 9, len: 0.82, lw: 0.125, spots: 10, c0: '#2f7a2a', c1: '#86c95a' }")
art('pl_ludwigia_palustris', "{ form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.05, spread: 0.95, stemColor: '#7f1d1d', round: true, c0: '#6b4a1e', c1: '#b3243f', tip: '#d92b4b', tipStart: 0.4 }")
art('pl_trapa', "{ form: 'trapa', n: 9, toothed: true, c0: '#2f7a2a', c1: '#6aa72f' }")
rep("ctx.fillStyle = 'rgba(127, 29, 29, 0.55)';\n                for (let k = 0; k < 4; k++) {\n                  const f = 0.3 + rnd() * 0.55;\n                  ctx.beginPath(); ctx.arc(Math.cos(ang) * len * f, base + Math.sin(ang) * len * f, Math.max(0.6, w * 0.012), 0, Math.PI * 2); ctx.fill();",
    "ctx.fillStyle = 'rgba(110, 30, 24, 0.6)';\n                const ns = p.spots === true ? 4 : p.spots;\n                for (let k = 0; k < ns; k++) {\n                  const f = 0.2 + rnd() * 0.65, off = ns > 4 ? (rnd() - 0.5) * w * p.lw * 1.1 * Math.sin(f * Math.PI) : 0;   // blotches all over the blade\n                  ctx.beginPath(); ctx.ellipse(Math.cos(ang) * len * f - Math.sin(ang) * off, base + Math.sin(ang) * len * f + Math.cos(ang) * off, Math.max(0.6, w * (ns > 4 ? 0.016 : 0.012)), Math.max(0.5, w * (ns > 4 ? 0.009 : 0.012)), ang, 0, Math.PI * 2); ctx.fill();")
# rosette: adjustable fan
rep("const ang = fan(p.n, i, 2.2) + (rnd() - 0.5) * 0.2 + sway(i, 0.5);\n            const len = H * p.len * (0.7 + rnd() * 0.3) * (1 - Math.abs(ang + Math.PI / 2) * 0.22);",
    "const ang = fan(p.n, i, p.fan || 2.2) + (rnd() - 0.5) * 0.2 + sway(i, 0.5);\n            const len = H * p.len * (0.7 + rnd() * 0.3) * (1 - Math.abs(ang + Math.PI / 2) * (p.fan ? 0.08 : 0.22));")
# stem / epiphyte: wavy-edged leaves
rep("lobes: cfg.lobes, cut: cfg.cut };\n            const L = fore", "lobes: cfg.lobes, cut: cfg.cut, wavy: cfg.wavy };\n            const L = fore")
rep("round: !!p.round, whorl: !!p.whorl, lobes: p.lobes, cut: p.cut,", "round: !!p.round, whorl: !!p.whorl, lobes: p.lobes, cut: p.cut, wavy: !!p.wavy,")
rep("{ rib: 'rgba(187, 247, 208, 0.28)', veins: 4, gloss: true, round: true });", "p.wavy ? { rib: 'rgba(187, 247, 208, 0.3)', wavy: true, gloss: true } : { rib: 'rgba(187, 247, 208, 0.28)', veins: 4, gloss: true, round: true });")
# trapa / mosaic: a floating rosette seen a little from above — toothed diamond leaves, small ones in the middle
a = s.index("          for (let i = 0; i < 10; i++) {\n            const a = (i / 10) * Math.PI * 2;"); b = s.index("        }\n      }\n", a)
s = s[:a] + """          const ring = (n, rad, sz, off) => {
            const L = [];
            for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + off; L.push({ a, y: Math.sin(a) }); }
            L.sort((u, v) => u.y - v.y).forEach(({ a }) => {   // far leaves first
              const cx2 = Math.cos(a) * w * rad, cy2 = padY + Math.sin(a) * w * rad * 0.28, l = w * sz, wd = l * 0.72;
              ctx.save(); ctx.translate(cx2, cy2); ctx.scale(1, 0.5); ctx.rotate(a);
              ctx.beginPath(); ctx.moveTo(-l * 0.9, 0); ctx.lineTo(-l * 0.1, -wd);
              if (p.toothed) { for (let k = 0; k < 4; k++) { ctx.lineTo(l * (0.05 + k * 0.24), -wd * (1 - (k + 0.5) / 4) - wd * 0.12); ctx.lineTo(l * (0.17 + k * 0.24), -wd * (1 - (k + 1) / 4)); } for (let k = 3; k >= 0; k--) { ctx.lineTo(l * (0.17 + k * 0.24), wd * (1 - (k + 1) / 4)); ctx.lineTo(l * (0.05 + k * 0.24), wd * (1 - (k + 0.5) / 4) + wd * 0.12); } }
              else ctx.lineTo(l, 0);
              ctx.lineTo(-l * 0.1, wd); ctx.closePath();
              ctx.fillStyle = pick(); ctx.fill();
              ctx.strokeStyle = 'rgba(20, 50, 20, 0.35)'; ctx.lineWidth = Math.max(0.3, w * 0.004); ctx.stroke();
              ctx.restore();
            });
          };
          const n = p.n || 10;
          ring(n, 0.27, 0.11, 0); ring(Math.max(5, Math.round(n * 0.7)), 0.15, 0.085, 0.4); ring(5, 0.05, 0.055, 0.9);
""" + s[b:]
# pads: tiny floating fronds (azolla); hyacinth: glossy leaves on swollen stalks above the water line
rep("        } else if (p.form === 'trapa') {", """        } else if (p.form === 'pads') {
          const padY = -h * 0.2;
          ctx.strokeStyle = 'rgba(120, 90, 60, 0.6)'; ctx.lineWidth = Math.max(0.3, w * 0.005);
          for (let i = 0; i < p.n; i++) {
            const x = (i / (p.n - 1) - 0.5) * w * 0.8 + (rnd() - 0.5) * w * 0.05, rx = w * p.r * (0.75 + rnd() * 0.5), y = padY + (rnd() - 0.5) * rx * 0.3;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(time + i) * w * 0.01, y + h * p.root * (0.5 + rnd() * 0.5)); ctx.stroke();
            const col = p.cols[Math.floor(rnd() * p.cols.length)];
            for (let k = 0; k < 5; k++) {   // a frond is a cluster of tiny scale leaves
              ctx.fillStyle = shade(col, (rnd() - 0.5) * 0.3);
              ctx.beginPath(); ctx.ellipse(x + (k - 2) * rx * 0.38 + (rnd() - 0.5) * rx * 0.2, y + (rnd() - 0.5) * rx * 0.22, rx * 0.34, rx * 0.2, 0, 0, Math.PI * 2); ctx.fill();
            }
          }
        } else if (p.form === 'hyacinth') {
          const padY = -h * 0.2;
          ctx.strokeStyle = 'rgba(60, 40, 70, 0.75)'; ctx.lineWidth = Math.max(0.4, w * 0.007);
          for (let r = 0; r < 12; r++) {   // dark feathery roots
            const x = (r / 11 - 0.5) * w * 0.34, len = h * 0.5 * (0.5 + rnd() * 0.5);
            ctx.beginPath(); ctx.moveTo(x, padY); ctx.quadraticCurveTo(x + Math.sin(time + r) * w * 0.03, padY + len * 0.5, x + Math.sin(time * 0.8 + r) * w * 0.05 + (r - 5.5) * w * 0.012, padY + len); ctx.stroke();
          }
          const nL = 6;
          for (let i = 0; i < nL; i++) {
            const ang = fan(nL, i, 1.9) + (rnd() - 0.5) * 0.15, len = h * (0.2 + rnd() * 0.08);
            const bx = (i / (nL - 1) - 0.5) * w * 0.2, mx = bx + Math.cos(ang) * len * 0.55, my = padY + Math.sin(ang) * len * 0.55, tx = bx + Math.cos(ang) * len, ty = padY + Math.sin(ang) * len;
            const g = ctx.createLinearGradient(mx - w * 0.04, 0, mx + w * 0.04, 0); g.addColorStop(0, '#3f8a2a'); g.addColorStop(0.5, '#9ad85a'); g.addColorStop(1, '#3f8a2a');
            ctx.fillStyle = g;   // the swollen, air-filled stalk
            ctx.save(); ctx.translate((bx + mx) / 2, (padY + my) / 2); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(0, 0, len * 0.36, w * 0.045, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            ctx.strokeStyle = '#4d9a2f'; ctx.lineWidth = Math.max(0.6, w * 0.014); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
            plantLeaf(ctx, tx, ty, w * 0.2 * (0.85 + rnd() * 0.3), w * 0.085, ang, mixColor('#2f8a2a', '#6fc04a', rnd()), { round: true, gloss: true, rib: 'rgba(220, 252, 231, 0.35)', veins: 3 });
          }
        } else if (p.form === 'trapa') {""")
# hand-drawn epiphytes: new kinds share the branches
rep("        } else if (id === 'pl_buce') {", "        } else if (id === 'pl_buce' || id === 'pl_buce_red') {\n          const rb = id === 'pl_buce_red';   // red-brown young leaves over dark green old ones")
rep("plantLeaf(ctx, bx, base, len, w * 0.07, ang, mixColor('#1a6156', '#1d4f3a', rnd()), { wavy: true, rib: 'rgba(94, 190, 170, 0.3)' });", "plantLeaf(ctx, bx, base, len, w * 0.07, ang, rb ? (i % 3 === 1 ? mixColor('#7a2f2a', '#9a4a32', rnd()) : mixColor('#3a3f26', '#5a3326', rnd())) : mixColor('#1a6156', '#1d4f3a', rnd()), { wavy: true, rib: rb ? 'rgba(254, 205, 190, 0.3)' : 'rgba(94, 190, 170, 0.3)' });")
rep("        } else if (id === 'pl_javafern' || id === 'pl_javafern_windelov') {", "        } else if (id === 'pl_javafern' || id === 'pl_javafern_windelov' || id === 'pl_javafern_narrow' || id === 'pl_javafern_trident') {\n          const slim = id === 'pl_javafern_narrow', tri = id === 'pl_javafern_trident';")
rep("          const n = 7;\n          for (let i = 0; i < n; i++) {\n            const ang = fan(n, i, 1.3) + (rnd() - 0.5) * 0.15 + sway(i, 0.7);", "          const n = slim ? 10 : 7;\n          for (let i = 0; i < n; i++) {\n            const ang = fan(n, i, slim ? 1.5 : 1.3) + (rnd() - 0.5) * 0.15 + sway(i, 0.7);")
rep("plantLeaf(ctx, lx, base, ll, w * (lace ? 0.05 : 0.065), ang, lc, { rib: 'rgba(20, 83, 45, 0.85)', veins: 6 });", "if (tri) plantLeaf(ctx, lx, base, ll * 0.85, w * 0.085, ang, lc, { rib: 'rgba(20, 83, 45, 0.7)', lobes: 2, cut: 0.18 });   // each leaf forks into a few narrow prongs\n            else plantLeaf(ctx, lx, base, ll, w * (slim ? 0.03 : lace ? 0.05 : 0.065), ang, lc, { rib: 'rgba(20, 83, 45, 0.85)', veins: slim ? 0 : 6 });")
# mosses that share a look
rep("        const look = MOSS_LOOK[id];\n        const A = PLANT_ATTACH,", "        const look = MOSS_LOOK[id];\n        if (look.as) id = look.as;   // drawn like another moss, in its own colours\n        const A = PLANT_ATTACH,")
rep("        pl_flame_moss: { c0: '#0f3d22', c1: '#5fd38a', tall: 1 }\n", "        pl_flame_moss: { c0: '#0f3d22', c1: '#5fd38a', tall: 1 },\n        pl_weeping_moss: { as: 'pl_moss', c0: '#0f3a1a', c1: '#6fbf4a', tall: 0.9 },\n        pl_subwassertang: { as: 'pl_pellia', c0: '#1a5a22', c1: '#9be07a', tall: 0.8 }\n")
# ---- new plants ----
NEW = [
 # id, zone, ko, en, ja, co2(0 no,1 rec,2 req), light(0 low,1 mid,2 high), w, h, cm, desc ko/en/ja, art
 ('pl_javafern_narrow','mg','자바펀 내로우 (좁은 잎)','Java Fern Narrow','ミクロソリウム・ナローリーフ',0,0,0.13,0.2,[9,16],'가늘고 긴 잎이 촘촘히 나는 자바펀 · 유목·돌 활착','Slender-leaved java fern for wood and stone','細長い葉が密に茂るミクロソリウム・流木や石に活着',None),
 ('pl_javafern_trident','mg','자바펀 트라이던트','Java Fern Trident','ミクロソリウム・トライデント',0,0,0.13,0.16,[9,12],'잎이 삼지창처럼 갈라지는 자바펀','Java fern whose leaves fork like a trident','葉が三つ叉のように分かれるミクロソリウム',None),
 ('pl_buce_red','mg','부세파란드라 레드 (브라우니)','Bucephalandra Red','ブセファランドラ・レッド',0,0,0.09,0.09,[6,5],'새잎이 적갈색으로 돋는 소형 활착 수초','Small epiphyte whose new leaves come in red-brown','新芽が赤褐色に色づく小型の活着水草',None),
 ('pl_anubias_coffeefolia','mg','아누비아스 커피폴리아','Anubias Coffeefolia','アヌビアス・コーヒーフォリア',0,0,0.14,0.14,[10,10],'잎이 물결치듯 주름지고 새잎은 적갈색','Ruffled leaves; new ones start red-brown','葉が波打ち、新葉は赤褐色',"{ form: 'epiphyte', n: 6, leafLen: 0.42, leafWid: 0.13, wavy: true, c0: '#1b4d2a', c1: '#5f4a26' }"),
 ('pl_weeping_moss','fg','위핑 모스','Weeping Moss','ウィーピングモス',0,0,0.12,0.1,[8,6],'아래로 늘어지며 자라 유목에 잘 어울리는 모스','Moss that hangs downward, lovely on driftwood','下へ垂れるように育ち、流木によく合うモス',None),
 ('pl_subwassertang','fg','수베르타 (쥐스바서탕)','Süsswassertang','ズスワッサータン',0,0,0.1,0.08,[8,5],'반투명한 연녹색 잎이 둥글게 뭉치는 활착 수초','Translucent light-green lobes forming round cushions','半透明の明るい緑の葉が丸くまとまる活着水草',None),
 ('pl_azolla','fl','물개구리밥 (아졸라·토종 부초)','Azolla (Korean native)','アカウキクサ（在来種）',0,1,0.15,0.06,[10,2],'비늘 같은 작은 잎이 붉게 물드는 토종 부초','Native floating fern; tiny scaly fronds turn red','うろこ状の小さな葉が赤く染まる在来の浮草',"{ form: 'pads', n: 9, r: 0.045, root: 0.12, cols: ['#5f9a2f', '#7aa83a', '#a5543a', '#8a3a30'] }"),
 ('pl_water_hyacinth','fl','부레옥잠','Water Hyacinth','ホテイアオイ',0,2,0.2,0.3,[18,22],'부푼 잎자루로 떠 있는 대형 부초 · 금붕어·송사리 수조에 인기','Large floater on swollen stalks; a favourite for goldfish and medaka','ふくらんだ葉柄で浮く大型の浮草・金魚やメダカに人気',"{ form: 'hyacinth' }"),
 ('pl_mosaic','fl','모자이크 플랜트 (루드위지아 세디오이데스)','Mosaic Plant','ルドウィジア・セディオイデス',0,2,0.18,0.1,[14,4],'마름모 잎이 모자이크처럼 둥글게 펼쳐지는 부엽 수초','Diamond leaves spread in a mosaic rosette on the surface','ひし形の葉がモザイクのように広がる浮葉植物',"{ form: 'trapa', n: 14, c0: '#4a8a2a', c1: '#b0452f' }"),
 ('pl_rotala_hra',"bg","로탈라 하라 (H\\'ra)","Rotala H\\'ra",'ロタラ・ハラ',2,2,0.12,0.4,[8,30],'가는 잎이 주황~붉은색으로 물드는 유경초','Fine-leaved stem plant turning orange to red','細い葉がオレンジ〜赤に染まる有茎草',"{ form: 'stem', stems: 5, leafLen: 0.13, leafWid: 0.014, spread: 1.05, stemColor: '#9a3412', c0: '#b45309', c1: '#f97316', tip: '#dc2626', tipStart: 0.5 }"),
 ('pl_rotala_macrandra','bg','로탈라 마크란드라','Rotala macrandra','ロタラ・マクランドラ',2,2,0.13,0.38,[8,28],'넓고 물결진 진홍색 잎 · 고광량·CO₂ 필요','Broad, wavy crimson leaves; needs strong light and CO₂','幅広く波打つ深紅の葉・強光とCO₂が必要',"{ form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.055, spread: 1.0, stemColor: '#881337', round: true, wavy: true, c0: '#9f1239', c1: '#e11d48', tip: '#fb7185', tipStart: 0.6 }"),
 ('pl_ludwigia_arcuata','bg','루드위지아 아쿠아타','Ludwigia arcuata','ルドウィジア・アルクアータ',1,2,0.12,0.36,[8,28],'바늘처럼 가는 잎이 주황빛으로 물드는 유경초','Needle-fine leaves that colour up orange-red','針のように細い葉がオレンジ色に染まる有茎草',"{ form: 'stem', stems: 5, leafLen: 0.15, leafWid: 0.01, spread: 1.1, stemColor: '#9a3412', c0: '#a16207', c1: '#ea580c', tip: '#dc2626', tipStart: 0.45 }"),
 ('pl_alternanthera_mini','mg','알테르난테라 레인키 미니','Alternanthera reineckii Mini','アルテルナンテラ・レインキー・ミニ',1,1,0.11,0.12,[8,8],'낮게 자라는 붉은 수초 · 전경~중경 포인트','Low-growing red plant for fore- and midground accents','低く育つ赤い水草・前景〜中景のアクセントに',"{ form: 'stem', stems: 5, leafLen: 0.2, leafWid: 0.05, spread: 1.15, stemColor: '#7f1d1d', rib: 'rgba(254, 205, 211, 0.3)', c0: '#6b1d3a', c1: '#b0264f' }"),
 ('pl_proserpinaca','mg','프로세르피나카 팔루스트리스 (머메이드 위드)','Mermaid Weed','プロセルピナカ・パルストリス',1,2,0.12,0.24,[8,16],'톱니처럼 갈라진 잎이 구릿빛으로 물드는 유경초','Saw-toothed leaves that turn copper-orange','のこぎり状に切れ込んだ葉が銅色に染まる有茎草',"{ form: 'stem', stems: 4, leafLen: 0.17, leafWid: 0.042, spread: 1.15, stemColor: '#7c4a12', lobes: 5, cut: 0.4, c0: '#65a30d', c1: '#c98a1e', tip: '#ea580c', tipStart: 0.5 }"),
 ('pl_pogostemon_stellatus','bg','포고스테몬 스텔라투스','Pogostemon stellatus','ポゴステモン・ステラータ',2,2,0.14,0.42,[10,32],'별처럼 돌려나는 가는 잎, 생장점이 보랏빛','Whorls of narrow leaves like stars; purple tips','星のように輪生する細い葉、頂芽は紫色',"{ form: 'stem', stems: 3, leafLen: 0.19, leafWid: 0.014, spread: 1.2, stemColor: '#4d5a1e', whorl: true, c0: '#5f7a1e', c1: '#b0b83a', tip: '#b77ad8', tipStart: 0.6 }"),
 ('pl_eriocaulon','fg','에리오카울론 시네레움','Eriocaulon cinereum','ホシクサ（エリオカウロン）',2,2,0.09,0.08,[6,6],'가는 잎이 공처럼 둥글게 퍼지는 전경 수초','Fine leaves radiating into a little ball','細い葉が球状に広がる前景草',"{ form: 'rosette', n: 26, len: 0.85, lw: 0.012, fan: 3.0, c0: '#65a30d', c1: '#d9f99d' }"),
 ('pl_crypto_balansae','bg','크립토코리네 발란세','Cryptocoryne balansae','クリプトコリネ・バランサエ',0,1,0.13,0.45,[10,40],'올록볼록 주름진 긴 잎이 수면까지 자라는 크립토','Long, crinkled leaves reaching the surface','でこぼこに波打つ長い葉が水面まで伸びるクリプト',"{ form: 'grass', n: 9, bw: 0.04, hmin: 0.6, spread: 0.45, tilt: 0.5, wavy: true, twist: true, c0: '#3f5a1a', c1: '#8a9a3e' }"),
 ('pl_potamogeton','bg','말즘 (토종)','Curled Pondweed (Korean native)','エビモ（在来種）',0,1,0.12,0.4,[8,35],'가장자리가 물결치는 잎 · 찬물에 강한 토종 수초','Wavy-edged leaves; a native that likes cool water','葉の縁が波打つ在来種・低水温に強い',"{ form: 'stem', stems: 4, leafLen: 0.19, leafWid: 0.03, spread: 1.0, stemColor: '#6b5a2a', wavy: true, rib: 'rgba(60, 50, 20, 0.5)', c0: '#4d6b1e', c1: '#9aa843' }"),
 ('pl_eleocharis_vivipara','bg','롱 헤어글라스 (엘레오카리스 비비파라)','Tall Hairgrass','エレオカリス・ビビパラ',0,1,0.13,0.4,[10,32],'실처럼 가늘고 긴 잎이 흐름에 나부끼는 후경초','Hair-fine tall blades that stream in the current','糸のように細長い葉が水流になびく後景草',"{ form: 'grass', n: 24, bw: 0.008, hmin: 0.55, spread: 0.7, tilt: 0.7, c0: '#3f8a1e', c1: '#a3e635' }"),
]
CO2 = [('불필요','Optional','不要'),('권장','Recommended','推奨'),('필수','Required','必須')]
LT = [('저광','Low','弱光'),('중광','Medium','中光'),('고광','High','強光')]
for c in CO2 + LT: assert s.count("ko: '%s', en: '%s', ja: '%s'" % c) > 0, c
rows = ''; cm = []; arts = ''
for (pid, zone, ko, en, ja, co2, lt, w, h, c, dk, de, dj, a) in NEW:
    rows += "        { id: '%s', zone: '%s', name: { ko: '%s', en: '%s', ja: '%s' }, co2Need: { ko: '%s', en: '%s', ja: '%s' }, lightNeed: { ko: '%s', en: '%s', ja: '%s' }, w: %s, h: %s, desc: { ko: '%s', en: '%s', ja: '%s' } },\n" % ((pid, zone, ko, en, ja) + CO2[co2] + LT[lt] + (w, h, dk, de, dj))
    cm.append('%s: [%d, %d]' % (pid, c[0], c[1]))
    if a: arts += "        %s: %s,\n" % (pid, a)
m = re.search(r"        \{ id: 'pl_flame_moss'.*\n", s); s = s[:m.end()] + rows + s[m.end():]
rep("pl_fissidens: [6, 3], pl_flame_moss: [6, 8]\n", "pl_fissidens: [6, 3], pl_flame_moss: [6, 8],\n        " + ', '.join(cm) + "\n")
m = re.search(r"        pl_flame_moss: \{ form: 'grass'.*\n", s); s = s[:m.end()] + arts + s[m.end():]
rep("'pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce', 'pl_duckweed', 'pl_trapa', 'pl_riccia', 'pl_bacopa']);", "'pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce', 'pl_duckweed', 'pl_trapa', 'pl_riccia', 'pl_bacopa',\n        'pl_azolla', 'pl_water_hyacinth', 'pl_mosaic', 'pl_rotala_hra', 'pl_ludwigia_arcuata', 'pl_pogostemon_stellatus', 'pl_potamogeton', 'pl_eleocharis_vivipara']);")
rep("'pl_fissidens', 'pl_flame_moss', 'pl_crypto_parva', 'pl_marsilea']);", "'pl_fissidens', 'pl_flame_moss', 'pl_crypto_parva', 'pl_marsilea',\n        'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia', 'pl_weeping_moss', 'pl_subwassertang', 'pl_eriocaulon', 'pl_crypto_balansae']);")
rep("'pl_frogbit', 'pl_salvinia', 'pl_duckweed', 'pl_redroot', 'pl_waterlettuce']);", "'pl_frogbit', 'pl_salvinia', 'pl_duckweed', 'pl_redroot', 'pl_waterlettuce', 'pl_azolla', 'pl_water_hyacinth', 'pl_crypto_balansae', 'pl_eleocharis_vivipara']);")
rep("'pl_flame_moss', 'pl_hygro_pinnatifida', 'pl_bolbitis']);", "'pl_flame_moss', 'pl_hygro_pinnatifida', 'pl_bolbitis', 'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia', 'pl_weeping_moss', 'pl_subwassertang']);")
rep("'pl_javafern_windelov', 'pl_buce', 'pl_bolbitis']);\n      const EPI_LOOK", "'pl_javafern_windelov', 'pl_buce', 'pl_bolbitis', 'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia']);\n      const EPI_LOOK")
rep("pl_bolbitis: ['#3f3a2a', 'rgba(40, 30, 20, 0.85)']\n", "pl_bolbitis: ['#3f3a2a', 'rgba(40, 30, 20, 0.85)'],\n        pl_javafern_narrow: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_javafern_trident: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_buce_red: ['#3f3a2a', 'rgba(150, 130, 95, 0.8)'], pl_anubias_coffeefolia: ['#4b3b26', 'rgba(196, 170, 120, 0.8)']\n")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok', len(NEW))
