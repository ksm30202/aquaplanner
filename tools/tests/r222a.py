import sys, re
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def sub_line(prefix, new):
    global s
    m = re.findall(r"^\s*" + re.escape(prefix) + r".*$", s, flags=re.M)
    if len(m) != 1: print('MISMATCH', prefix, len(m)); sys.exit(1)
    s = s.replace(m[0], new)
def rep(o,n):
    global s
    if s.count(o)!=1: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
# finder hints, rechecked against the species' published diagnoses (FishBase summaries of the original descriptions)
sub_line("kr_nakdong_bitterling: ['칼납자루와",
"""        kr_nakdong_bitterling: ['낙동강 수계에만 삶. 몸이 갈색빛이고, 수컷 뒷지느러미 끝의 검은 테두리가 칼납자루보다 넓어 지느러미 중간까지 이어짐', 'Found only in the Nakdong river system. Brownish body; the black edge of the male\\'s anal fin is wider than in the sword bitterling, running back to the middle of the fin', '洛東江水系だけにすむ。体は褐色がかり、雄のしりびれ先端の黒い縁がカルナプチャルより広く、ひれの中ほどまで続く', 1],""")
sub_line("kr_true_shiri: ['쉬리와",
"""        kr_true_shiri: ['쉬리와 매우 비슷하나 낙동강·섬진강 수계에 삶. 꼬리지느러미의 검은 띠가 굵고 적으며(쉬리는 가는 띠가 여러 줄), 등·뒷지느러미 띠는 더 가늘다', 'Very like the shiri, but of the Nakdong and Seomjin rivers. The black bands on the tail are few and thick (the shiri has many thin ones); the bands on the dorsal and anal fins are thinner', 'シュリによく似るが洛東江・蟾津江水系にすむ。尾びれの黒い帯は太く本数が少なく（シュリは細い帯が多い）、背・しりびれの帯はより細い', 1],""")
rep("kr_nakdong_bitterling: ['1', 'n', 'p', 'n']", "kr_nakdong_bitterling: ['1', 'n', 'rp', 'n']")
# drawings: shiri = many thin tail bands and thick dorsal bands; true shiri = few thick tail bands and thin dorsal bands
rep("""        kr_shiri: { tailSpots: null, tailBands: 3, finBands: 2,""", """        kr_shiri: { tailSpots: null, tailBands: 4, tailBandW: 0.6, finBands: 2, finBandW: 1.2,""")
rep("""        kr_true_shiri: { tailSpots: null, tailBands: 3, finBands: 2,""", """        kr_true_shiri: { tailSpots: null, tailBands: 2, tailBandW: 1.5, finBands: 2, finBandW: 0.55,""")
rep("""        if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)'; ctx.lineWidth = TL * 0.085; ctx.lineJoin = 'round';
          for (let c = 0; c < tr.tailBands; c++) { const x = -TL * (0.3 + c * 0.25);""",
"""        if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)'; ctx.lineWidth = TL * 0.085 * (tr.tailBandW || 1); ctx.lineJoin = 'round';
          const gap = tr.tailBands > 3 ? 0.18 : tr.tailBands < 3 ? 0.36 : 0.25;
          for (let c = 0; c < tr.tailBands; c++) { const x = -TL * (0.3 + c * gap);""")
rep("""          for (let r = 0; r < (tr.finBands || 0); r++) ctx.fillRect(-L, -D * 0.5 - hh * (0.38 + 0.36 * r) - hh * 0.07, L * 2, hh * 0.14);""",
"""          for (let r = 0; r < (tr.finBands || 0); r++) { const bw = hh * 0.14 * (tr.finBandW || 1); ctx.fillRect(-L, -D * 0.5 - hh * (0.38 + 0.36 * r) - bw / 2, L * 2, bw); }""")
open(P,'w',encoding='utf-8').write(s); print('ok')
