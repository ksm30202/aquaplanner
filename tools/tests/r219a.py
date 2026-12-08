import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n):
    global s
    if s.count(o)!=1: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
# byBox: pixels that look like the background (a hand or tray showing round a narrow fish) are left out of the pattern reading
rep("""          const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2, us = [], vs = [], ls = [], ci = [];
          for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
            const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
            us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(y * W + x));
            if (ex * ex + ey * ey < 0.3) ci.push(y * W + x); }""",
"""          const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2; let us = [], vs = [], ls = [], ci = [];
          const pick = (skipBg) => { us = []; vs = []; ls = []; ci = [];
            for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
              const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
              const i = y * W + x; if (skipBg && (dist(i, C[0]) <= thr[0] * 0.6 || dist(i, C[1]) <= thr[1] * 0.6)) continue;
              us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(i));
              if (ex * ex + ey * ey < 0.3) ci.push(i); } return us.length; };
          const all = pick(false); if (pick(true) < all * 0.45) pick(false);   // keep the background colour out unless that leaves too little""")
# C and thr must exist before byBox can be called: they are computed before the first call already; check the order below in the script
# spots only when the dark and light patches clump over neighbouring cells (scale glints and noise do not)
rep("""        const sB = sd(rc), sS = sd(rr), sD = sd(cell);""",
"""        const sB = sd(rc), sS = sd(rr), sD = sd(cell);
        let acN = 0, acD = 0; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) { const c0 = cell[a * V + b]; acD += c0 * c0; if (a + 1 < U) acN += c0 * cell[(a + 1) * V + b]; if (b + 1 < V) acN += c0 * cell[a * V + b + 1]; }
        const ac = acD ? acN / acD / 2 : 0;   // neighbour likeness of the leftover patchiness: about 0 for speckle, higher for real blotches""")
rep("""        else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25) pat = 'd';
        return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips };""",
"""        else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25 && ac >= 0.15) pat = 'd';
        return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips, ac: +ac.toFixed(2) };""")
open(P,'w',encoding='utf-8').write(s); print('ok')
