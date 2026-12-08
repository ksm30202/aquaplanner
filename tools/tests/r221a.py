import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n,c=1):
    global s
    if s.count(o)!=c: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
# a tail with a coloured margin keeps its colour out to the edge, so the margin sits on the fin instead of floating past a faded tip
rep("""        tg.addColorStop(1, finStyle(0.5, finOf('tail')));""",
"""        tg.addColorStop(1, finStyle(tr.tailEdge ? 0.82 : 0.5, finOf('tail')));""")
# youkihi medaka: small dorsal far back over the rear of a long-based anal fin
rep("""        wn_jp_medaka_youkihi: { prof: { dorsalBack: true, dorsal: 0.3 } },""",
"""        wn_jp_medaka_youkihi: { prof: { dorsalBack: true, dorsalDx: -0.3, dorsalW: 0.55, dorsal: 0.26, analLong: true, analStart: 0.04, analEnd: -0.34, anal: 0.2, tail: 'round', tailLen: 0.2 } },""")
open(P,'w',encoding='utf-8').write(s); print('ok')
