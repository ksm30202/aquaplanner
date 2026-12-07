# snouts as an ogive (curved, bullet-like) instead of a straight-sided triangle; the eye barely moves back
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
TX="nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.17 * L"; TY="noseY * pt * 0.7 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.5 * pt)"; T2="peakX + (0.26 - 0.06 * pt) * L"
NTX="nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.075 * L"; NTY="noseY * pt * 0.35 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.22 * pt)"; NT2="peakX + 0.26 * L"
rep(TX,NTX,2); rep(TY,NTY,2); rep(T2,NT2,2)
# belly side
rep("ctx.quadraticCurveTo(nx - (0.04 + 0.1 * pt) * L, D * 0.44 - (D * 0.44 - noseY) * 0.45 * pt, nx, noseY);","ctx.quadraticCurveTo(nx - (0.04 + 0.05 * pt) * L, D * 0.44 - (D * 0.44 - noseY) * 0.22 * pt, nx, noseY);")
rep("const qx = nx - (0.04 + 0.1 * pt) * L, qy = D * 0.44 - (D * 0.44 - noseY) * 0.45 * pt;","const qx = nx - (0.04 + 0.05 * pt) * L, qy = D * 0.44 - (D * 0.44 - noseY) * 0.22 * pt;")
rep("ctx.bezierCurveTo((0.3 - 0.04 * pt) * L, D * 0.5 * b, nx - pt * 0.15 * L, D * 0.32 - (D * 0.32 - noseY) * 0.6 * pt, nx, noseY);","ctx.bezierCurveTo(0.3 * L, D * 0.5 * b, nx - pt * 0.07 * L, D * 0.32 - (D * 0.32 - noseY) * 0.28 * pt, nx, noseY);")
rep(": [nx, noseY, nx - pt * 0.15 * L, D * 0.32 - (D * 0.32 - noseY) * 0.6 * pt, (0.3 - 0.04 * pt) * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b];",": [nx, noseY, nx - pt * 0.07 * L, D * 0.32 - (D * 0.32 - noseY) * 0.28 * pt, 0.3 * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b];")
# the eye: almost where it was, at most a little back
rep("* L - pt * 0.035 * L;","* L - pt * 0.012 * L;")
rep("for (let k = 0; k < 14 && bot - top < er * 3.1; k++) { ex -= 0.01 * L;","for (let k = 0; k < 4 && bot - top < er * 2.9; k++) { ex -= 0.008 * L;")
rep("const lo = top + er * 1.25, hi = bot - er * 1.25;","const lo = top + er * 1.2, hi = bot - er * 1.2;")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
