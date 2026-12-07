# r202: composition shapes (triangle, concave, convex) drawn over the tank as a height outline
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""      const COMP_LINES = { thirds: [1 / 3, 2 / 3], golden: [0.382, 0.618] };""", """      const COMP_LINES = { thirds: [1 / 3, 2 / 3], golden: [0.382, 0.618] };
      // the three classic outlines of a layout: how high things stand from left (0) to right (1), as a share of the water height
      const COMP_SHAPES = {
        tri_l: { name: () => L('삼각 구도 (왼쪽 높게)', 'Triangle (high on the left)', '三角構図（左が高い）'), f: (u) => 0.9 - 0.78 * Math.pow(u, 0.85),
          tip: () => L('왼쪽 끝을 가장 높게 하고 오른쪽으로 갈수록 낮아지게 놓아요. 높은 쪽에는 키 큰 유목과 후경초를, 낮은 쪽에는 전경초와 빈 공간을 두면 시선이 비스듬히 흘러요.', 'Highest at the left end, falling away to the right. Tall wood and background plants on the high side, carpet plants and open water on the low side, so the eye travels along the slope.', '左端を最も高くし、右へ行くほど低くします。高い側に背の高い流木と後景草、低い側に前景草と空間を置くと、視線が斜めに流れます。') },
        tri_r: { name: () => L('삼각 구도 (오른쪽 높게)', 'Triangle (high on the right)', '三角構図（右が高い）'), f: (u) => 0.9 - 0.78 * Math.pow(1 - u, 0.85),
          tip: () => L('오른쪽 끝을 가장 높게 하고 왼쪽으로 갈수록 낮아지게 놓아요. 높은 쪽에는 키 큰 유목과 후경초를, 낮은 쪽에는 전경초와 빈 공간을 두면 시선이 비스듬히 흘러요.', 'Highest at the right end, falling away to the left. Tall wood and background plants on the high side, carpet plants and open water on the low side, so the eye travels along the slope.', '右端を最も高くし、左へ行くほど低くします。高い側に背の高い流木と後景草、低い側に前景草と空間を置くと、視線が斜めに流れます。') },
        concave: { name: () => L('오목 구도 (양쪽 높게)', 'Concave (high at both sides)', '凹型構図（両側が高い）'), f: (u) => 0.14 + 0.74 * Math.pow(Math.abs(u - 0.618) / (u < 0.618 ? 0.618 : 0.382), 1.5),
          tip: () => L('양쪽을 높게 쌓고, 한가운데에서 조금 벗어난 곳을 낮게 비워 길이나 골짜기처럼 보이게 해요. 비운 자리 뒤로 시선이 빠져 깊이감이 가장 잘 살아나요.', 'Build both sides high and leave a low, open gap a little off centre, like a path or a valley. The eye is drawn through the gap, which gives the strongest sense of depth.', '両側を高くし、中央から少し外れた所を低く空けて、道や谷のように見せます。空いた所の奥へ視線が抜け、奥行きが最もよく出ます。') },
        convex: { name: () => L('볼록 구도 (섬처럼)', 'Convex (an island)', '凸型構図（島のように）'), f: (u) => 0.12 + 0.76 * Math.exp(-Math.pow((u - 0.4) / 0.22, 2)),
          tip: () => L('한가운데에서 조금 벗어난 곳에 돌·유목과 수초를 섬처럼 모아 높이고, 양옆은 낮게 비워요. 작은 수조에 잘 어울리고 물고기가 헤엄칠 공간이 넓어요.', 'Gather stones, wood and plants into an island a little off centre and keep both sides low and open. It suits small tanks and leaves plenty of swimming room.', '中央から少し外れた所に石・流木と水草を島のようにまとめて高くし、両脇は低く空けます。小型水槽によく合い、魚の泳ぐ空間が広くとれます。') }
      };""")
rep("""        const lines = COMP_LINES[COMP_GUIDE === 'off' ? 'golden' : COMP_GUIDE];
        const it = compSubject();""", """        const lines = COMP_LINES[COMP_GUIDE] || COMP_LINES.golden;
        const it = compSubject();""")
rep("""          <div class="compat-reason ${adv.lv}">• ${adv.txt}</div>""", """          <div class="section-label" style="font-size:11.5px; margin-top:8px;"><span>${L('전체 모양(높낮이 흐름) 보기', 'Show an overall outline (how the height runs)', '全体の形（高さの流れ）を表示')}</span></div>
          <div class="comp-row">${b('tri_l', L('◣ 삼각(좌)', '◣ Triangle L', '◣ 三角(左)'))}${b('tri_r', L('◢ 삼각(우)', '◢ Triangle R', '◢ 三角(右)'))}${b('concave', L('⌣ 오목', '⌣ Concave', '⌣ 凹型'))}${b('convex', L('⌢ 볼록', '⌢ Convex', '⌢ 凸型'))}</div>
          ${COMP_SHAPES[COMP_GUIDE] ? `<div class="compat-reason info" id="compShapeTip">• <b>${COMP_SHAPES[COMP_GUIDE].name()}</b> — ${COMP_SHAPES[COMP_GUIDE].tip()}</div>` : ''}
          <div class="compat-reason ${adv.lv}">• ${adv.txt}</div>""")
rep("""      function drawCompGuide(ctx, tank) {
        if (COMP_GUIDE === 'off' || !COMP_LINES[COMP_GUIDE]) return;""", """      function drawCompGuide(ctx, tank) {
        if (COMP_SHAPES[COMP_GUIDE]) {   // an outline to build up to: dashed line with a faint fill beneath it
          const sh = COMP_SHAPES[COMP_GUIDE], top = tank.y + tank.h * surfNy(), bot = tank.y + tank.h, H = bot - top, N = 48;
          ctx.save(); ctx.beginPath(); ctx.rect(tank.x, top, tank.w, H); ctx.clip();
          ctx.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N, x = tank.x + tank.w * u, y = bot - H * Math.max(0.05, Math.min(0.95, sh.f(u))); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
          ctx.setLineDash([7, 5]); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)'; ctx.stroke(); ctx.setLineDash([]);
          ctx.lineTo(tank.x + tank.w, bot); ctx.lineTo(tank.x, bot); ctx.closePath(); ctx.fillStyle = 'rgba(253, 224, 71, 0.07)'; ctx.fill();
          const lab = sh.name(); ctx.font = '700 10px sans-serif'; const tw = ctx.measureText(lab).width;
          ctx.fillStyle = 'rgba(66, 32, 6, 0.75)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tank.x + 6, top + 6, tw + 12, 15, 7); else ctx.rect(tank.x + 6, top + 6, tw + 12, 15); ctx.fill();
          ctx.fillStyle = '#fde68a'; ctx.textBaseline = 'middle'; ctx.fillText(lab, tank.x + 12, top + 13.5); ctx.textBaseline = 'alphabetic';
          ctx.restore(); return;
        }
        if (COMP_GUIDE === 'off' || !COMP_LINES[COMP_GUIDE]) return;""")
open(P,'w',encoding='utf-8').write(s); print('ok')
