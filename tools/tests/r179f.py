# the forehead stays full above the eye (the snout slopes away in front of it) and the eye sits in the upper part of the head
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
rep("noseY * pt * 0.35 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.22 * pt)","noseY * pt * 0.2 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.08 * pt)",2)
rep("const lo = top + er * 1.2, hi = bot - er * 1.2; ey = hi < lo ? (top + bot) / 2 : Math.min(hi, Math.max(lo, ey)); }",
    "const lo = top + er * 1.2, hi = bot - er * 1.2; if (pt > 0) { const want = top + (bot - top) * 0.3, k = Math.min(1, pt * 2); ey = ey * (1 - k) + want * k; } ey = hi < lo ? (top + bot) / 2 : Math.min(hi, Math.max(lo, ey)); }")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
