import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n):
    global s
    if s.count(o)!=1: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
rep("""        const ac = acD ? acN / acD / 2 : 0;   // neighbour likeness of the leftover patchiness: about 0 for speckle, higher for real blotches""",
"""        const ac = acD ? acN / acD / 2 : 0;   // neighbour likeness of the leftover patchiness: about 0 for speckle, higher for real blotches
        // separate dark spots: real dots or blotches make several small dark clumps; a shine or shadow across the body makes one or two big ones
        let nDark = 0, bigDark = 0; { const sdv = sd(cell), seen = new Uint8Array(U * V), dk = (k) => cell[k] < -0.7 * sdv;
          for (let k0 = 0; k0 < U * V; k0++) { if (seen[k0] || !dk(k0)) continue; let n = 0; const st = [k0]; seen[k0] = 1;
            while (st.length) { const k = st.pop(), a = (k / V) | 0, b = k % V; n++;
              [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].forEach(([a2, b2]) => { if (a2 < 0 || a2 >= U || b2 < 0 || b2 >= V) return; const k2 = a2 * V + b2; if (!seen[k2] && dk(k2)) { seen[k2] = 1; st.push(k2); } }); }
            if (n <= U * V * 0.12) nDark++; else bigDark++; } }""")
rep("""        else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25 && ac >= 0.15) pat = 'd';
        return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips, ac: +ac.toFixed(2) };""",
"""        else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25 && ac >= 0.15 && nDark >= 4 && nDark > bigDark * 3) pat = 'd';
        return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips, ac: +ac.toFixed(2), nDark, bigDark };""")
open(P,'w',encoding='utf-8').write(s); print('ok')
