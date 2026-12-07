# bottom-dwellers (gudgeons, loaches, corys): the eye sits right at the top of the head, as in life; snouts a little shorter
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("const lo = top + er * 1.2, hi = bot - er * 1.2; if (pt > 0) { const want = top + (bot - top) * 0.3, k = Math.min(1, pt * 2); ey = ey * (1 - k) + want * k; }",
    "const high = prof.flatBelly || prof.snoutDown;   // bottom-dwellers carry the eye at the very top of the head\n          const lo = top + er * (high ? 0.95 : 1.2), hi = bot - er * 1.2; if (pt > 0) { const want = high ? lo : top + (bot - top) * 0.3, k = high ? 1 : Math.min(1, pt * 2); ey = ey * (1 - k) + want * k; }")
for k,v in [('kr_barbel_steed: 0.7','0.55'),('kr_longnose_barbel: 0.7','0.55'),('kr_sand_loach: 0.7','0.55'),('kr_koreocobitis: 0.7','0.5')]:
    assert s.count(k)==1; s=s.replace(k,k.split(':')[0]+': '+v)
rep("gudgeon: 0.55,","gudgeon: 0.4,")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
