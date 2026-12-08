import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n):
    global s
    if s.count(o)!=1: print('MISMATCH',repr(o[:80])); sys.exit(1)
    s=s.replace(o,n)
rep("""        tr_pygmy_cory: { prof: { dorsal: 0.24 }, fins: { dorsal: '#e8ecef', tail: '#e8ecef', anal: '#e8ecef', pelvic: '#e8ecef' } },
        tr_rosy_barb: { prof: { dorsal: 0.32, anal: 0.28 } },
        tr_bolivian_ram: { tailEdgeW: 0.4, dorsalEdgeW: 0.6 },
        kr_rainbow_gudgeon: { pat: 'nigripin', dorsalSpot: null, finBands: 1, lobeStreaks: 'rgba(40, 34, 24, 0.7)', fins: { dorsal: '#8f8870', tail: '#a8a088', anal: '#b0a98e', pelvic: '#b0a98e' } }""",
"""        kr_rainbow_gudgeon: { shoulderBar: true, pat: 'nigripin', dorsalSpot: null, finBands: 1, lobeStreaks: 'rgba(40, 34, 24, 0.7)', fins: { dorsal: '#8f8870', tail: '#a8a088', anal: '#b0a98e', pelvic: '#b0a98e' } }""")
rep("kr_sarcocheilichthys: { shoulderBar: true }, kr_rainbow_gudgeon: { shoulderBar: true },","kr_sarcocheilichthys: { shoulderBar: true },")
rep("tr_rosy_barb: { pat: 'onespot' },","tr_rosy_barb: { pat: 'onespot', prof: { dorsal: 0.32, anal: 0.28 } },")
rep("tr_pygmy_cory: { pat: 'pygmy', clearFins: true, prof: { dorsal: 0.4 } },","tr_pygmy_cory: { pat: 'pygmy', clearFins: true, prof: { dorsal: 0.24 } },")
rep("tr_bolivian_ram: { pat: 'bolivian2', fins:","tr_bolivian_ram: { pat: 'bolivian2', tailEdgeW: 0.4, dorsalEdgeW: 0.6, fins:")
open(P,'w',encoding='utf-8').write(s); print('ok')
