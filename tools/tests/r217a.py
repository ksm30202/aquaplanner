import sys
P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()
n0 = 0
def rep(old, new, cnt=1):
    global s, n0
    c = s.count(old)
    if c != cnt:
        print('MISMATCH', c, repr(old[:90])); sys.exit(1)
    s = s.replace(old, new); n0 += 1

# 1. arowana: long low dorsal/anal ribbons that rise toward the rear and nearly meet the tail; anal starts further forward
rep("""          } else ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);""",
"""          } else if (prof.finsBack) ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal * 0.45), pX + 0.14 * L, -D * (0.5 + prof.dorsal * 1.05), pX + 0.01 * L, -pd * 0.5 - D * prof.dorsal * 0.8);   // arowana: a low ribbon, tallest at its rear end next to the tail
          else ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);""")
rep("""          const as = prof.analStart != null ? prof.analStart * L : prof.finsBack ? -0.1 * L : 0.14 * L;""",
"""          const as = prof.analStart != null ? prof.analStart * L : prof.finsBack ? 0.04 * L : 0.14 * L;""")
rep("""          } else ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);""",
"""          } else if (prof.finsBack) ctx.bezierCurveTo(as - 0.16 * L, D * (0.5 + prof.anal * 0.4), pX + 0.16 * L, D * (0.5 + prof.anal * 1.05), pX + 0.01 * L, pd * 0.5 + D * prof.anal * 0.8);
          else ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);""")
# short chin barbels pointing forward from the lower jaw tip
rep("""          [0, 0.03].forEach(dy => { ctx.beginPath(); ctx.moveTo(nx - L * 0.01, noseY + D * (0.04 + dy)); ctx.quadraticCurveTo(nx + L * 0.07, noseY - D * 0.02, nx + L * 0.1, noseY - D * (0.28 + dy * 2)); ctx.stroke(); });""",
"""          [0, 0.04].forEach(dy => { ctx.beginPath(); ctx.moveTo(nx - L * 0.012, noseY + D * (0.03 + dy)); ctx.quadraticCurveTo(nx + L * 0.03, noseY + D * (0.04 + dy), nx + L * 0.065, noseY - D * (0.06 - dy)); ctx.stroke(); });""")

# 2. puffers: the small anal fin sits far back under the dorsal
rep("""        } else if (prof.anal > 0 && !sp._marks?.gono) {
          ctx.moveTo(-0.02 * L, D * 0.47 * b);
          ctx.quadraticCurveTo(-0.1 * L, D * (0.5 + prof.anal), -0.22 * L, D * (0.48 + prof.anal * 0.9));
          ctx.lineTo(pX + 0.12 * L, pd * 0.6);""",
"""        } else if (prof.anal > 0 && !sp._marks?.gono) {
          const ax = (prof.analDx || 0) * L, aw = prof.analW ?? 1;   // puffers: a small anal fin far back, under the dorsal
          ctx.moveTo(-0.02 * L * aw + ax, D * 0.47 * b);
          ctx.quadraticCurveTo(-0.1 * L * aw + ax, D * (0.5 + prof.anal), -0.22 * L * aw + ax, D * (0.48 + prof.anal * 0.9));
          ctx.lineTo(Math.max(pX + 0.12 * L, -0.24 * L * aw + ax), pd * 0.6);""")
rep("""        puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.22, anal: 0.2, bigEye: true, noPelvic: true, dorsalDx: -0.22, dorsalW: 0.6 },""",
"""        puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.22, anal: 0.2, bigEye: true, noPelvic: true, dorsalDx: -0.22, dorsalW: 0.6, analDx: -0.18, analW: 0.6 },""")
# red-eye puffer: a pale net over a dark olive back, cream belly with a few specks
rep("""          case 'puffer_red':      // a cream belly and darker blotches over a brown back
            rect(nx, pX, D * 0.12, D * 0.7, 'rgba(250, 240, 220, 0.9)');
            dots(12, 'rgba(50, 25, 8, 0.6)', 0.03, 0.06, -0.5, 0.05);
            break;""",
"""          case 'puffer_red': {    // red-eye puffer: dark olive patches split by thin pale lines (a maze) over the back, cream belly with a few dark specks
            rect(nx, pX, -D, D * 0.12, 'rgba(216, 201, 138, 0.85)');
            for (let r = 0; r < 4; r++) for (let x = 0.42 * L - r * 0.03 * L; x > pX - 0.02 * L; x -= 0.075 * L) {
              const y = -D * (0.46 - r * 0.15) + (rnd() - 0.5) * D * 0.04;
              blob(x + (rnd() - 0.5) * 0.02 * L, y, L * (0.028 + rnd() * 0.01), D * (0.06 + rnd() * 0.015), rnd() * 2, 'rgba(77, 68, 38, 0.92)');
            }
            rect(nx, pX, D * 0.12, D * 0.7, 'rgba(239, 230, 200, 0.95)');
            for (let i = 0; i < 6; i++) blob(0.3 * L - i * 0.09 * L, D * (0.2 + rnd() * 0.15), L * 0.007, L * 0.007, 0, 'rgba(60, 50, 30, 0.7)');
            break; }""")

# 3. Endler's livebearer: clear tail with orange, black-edged bands along the top and bottom; body patches in fixed places with a black comma bar
rep("""          case 'endler':
            ['#f97316', '#22d3ee', '#111827', '#a3e635'].forEach(c => {
              ctx.beginPath();
              ctx.ellipse(pX + (0.1 + rnd() * 0.55) * L, D * (rnd() - 0.5) * 0.6, 0.06 * L, D * 0.14, rnd() * 2, 0, Math.PI * 2);
              ctx.fillStyle = mixColor(c, c, 0, 0.75);
              ctx.fill();
            });
            break;""",
"""          case 'endler':   // neon-orange patches, a metallic green sheen and a black comma bar mid-body
            blob(0.16 * L, D * 0.04, 0.07 * L, D * 0.2, 0.3, 'rgba(249, 115, 22, 0.85)');
            blob(-0.08 * L, -D * 0.12, 0.09 * L, D * 0.16, -0.2, 'rgba(132, 204, 22, 0.6)');
            blob(-0.26 * L, D * 0.06, 0.06 * L, D * 0.16, 0, 'rgba(249, 115, 22, 0.8)');
            ctx.fillStyle = 'rgba(17, 24, 39, 0.85)'; ctx.beginPath(); ctx.moveTo(0.04 * L, -D * 0.3); ctx.quadraticCurveTo(0.0, 0, 0.03 * L, D * 0.28); ctx.lineTo(-0.01 * L, D * 0.26); ctx.quadraticCurveTo(-0.035 * L, 0, 0.0, -D * 0.3); ctx.closePath(); ctx.fill();
            break;""")
rep("""        if (sp.shape === 'guppy' && detail && sp.id !== 'kr_medaka') {""",
"""        if (tr.tailRims) {   // Endler's: orange bands with black edging along the top and bottom of a clear tail
          ctx.fillStyle = tr.tailRims; ctx.fillRect(-TL * 1.3, -H, TL * 1.4, H * 0.7); ctx.fillRect(-TL * 1.3, H * 0.3, TL * 1.4, H * 0.7);
          ctx.fillStyle = 'rgba(17, 24, 39, 0.85)'; ctx.fillRect(-TL * 1.3, -H * 0.31, TL * 1.4, H * 0.07); ctx.fillRect(-TL * 1.3, H * 0.24, TL * 1.4, H * 0.07);
        }
        if (sp.shape === 'guppy' && detail && sp.id !== 'kr_medaka' && !tr.tailRims) {""")
rep("""        tr_endlers_guppy: { tailEdge: '#ff7a1a', fins: { tail: '#e5e7eb' }, prof: { tail: 'round', tailLen: 0.2, dorsal: 0.3 } }""",
"""        tr_endlers_guppy: { tailEdge: null, tailRims: '#ff7a1a', dorsalTip: '#111827', fins: { tail: '#eef2f5', dorsal: '#f97316' }, prof: { tail: 'round', tailLen: 0.22, dorsal: 0.26 } },
        tr_redeye_puffer: { fins: { tail: '#8a7a5c', dorsal: '#a39370', anal: '#cfc3a0' } },
        tr_harlequin: { prof: { dorsal: 0.3, anal: 0.3 } },
        tr_pygmy_cory: { prof: { dorsal: 0.24 }, fins: { dorsal: '#e8ecef', tail: '#e8ecef', anal: '#e8ecef', pelvic: '#e8ecef' } },
        tr_rosy_barb: { prof: { dorsal: 0.32, anal: 0.28 } },
        tr_bolivian_ram: { tailEdgeW: 0.4, dorsalEdgeW: 0.6 },
        kr_rainbow_gudgeon: { pat: 'nigripin', dorsalSpot: null, finBands: 1, lobeStreaks: 'rgba(40, 34, 24, 0.7)', fins: { dorsal: '#8f8870', tail: '#a8a088', anal: '#b0a98e', pelvic: '#b0a98e' } }""")
# tail edge width per species
rep("""        if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.07, """, """        if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.07 * (tr.tailEdgeW || 1), """)
# 중고기: dark streaks along both tail lobes
rep("""        if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)';""",
"""        if (tr.lobeStreaks) { ctx.strokeStyle = tr.lobeStreaks; ctx.lineWidth = Math.max(0.7, H * 0.07); ctx.lineCap = 'round';
          [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(-TL * 0.08, sg * pd * 0.2); ctx.lineTo(-TL * 0.9, sg * H * 0.36); ctx.stroke(); }); }
        if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)';""")
rep("""          case 'pygmy':   // pygmy cory: a bold black line from snout to tail, a thin one lower down
            rect(nx, pX, -D * 0.06, D * 0.04, 'rgba(10, 10, 15, 0.88)');""",
"""          case 'pygmy':   // pygmy cory: a bold black line from snout to tail ending in a spot, a thin one lower down
            rect(nx, pX, -D * 0.09, D * 0.07, 'rgba(22, 22, 22, 0.9)');
            blob(pX + 0.03 * L, -D * 0.01, 0.035 * L, D * 0.13, 0, 'rgba(22, 22, 22, 0.9)');""")
rep("""          case 'darkstripe':""",
"""          case 'nigripin':   // 중고기: a soft dusky side band and scattered dark flecks
            rect(0.3 * L, pX, -D * 0.07, D * 0.06, 'rgba(45, 38, 26, 0.32)');
            dots(34, 'rgba(38, 32, 22, 0.72)', 0.005, 0.012, -0.42, 0.22);
            break;
          case 'darkstripe':""")

# 4. angelfish: bars through the eye, behind the gill (short), the main one running on into the dorsal and anal sails, and at the tail base
rep("""        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();
        ctx.save(); ctx.transform(1, 0, -sailA, 1, sailA * D * 0.42, 0);""",
"""        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke();
        const sailBar = (sg) => { if (sp.id !== 'tr_angelfish') return; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(15, 23, 42, 0.62)'; ctx.beginPath();
          ctx.moveTo(-0.03 * L, sg * D * 0.3); ctx.lineTo(-0.11 * L, sg * D * 0.3); ctx.lineTo(-0.4 * L, sg * L * 0.92); ctx.lineTo(-0.3 * L, sg * L * 0.92); ctx.closePath(); ctx.fill(); ctx.restore(); };
        sailBar(-1);
        ctx.fillStyle = finFill(0.85); ctx.restore();
        ctx.save(); ctx.transform(1, 0, -sailA, 1, sailA * D * 0.42, 0);""")
rep("""        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();
        ctx.strokeStyle = finFill(0.85);""",
"""        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); sailBar(1); ctx.restore();
        ctx.strokeStyle = finFill(0.85);""")
rep("""        [0.3, 0.0, -0.3].forEach(x => ctx.fillRect(x * L - 0.035 * L, -L, 0.07 * L, 2 * L));""",
"""        if (sp.id === 'tr_angelfish') {
          ctx.fillRect(0.33 * L - 0.025 * L, -L, 0.05 * L, 2 * L);                // through the eye
          ctx.fillRect(0.15 * L - 0.02 * L, -L, 0.04 * L, L * 0.95);             // behind the gill cover, ending above the belly
          ctx.fillRect(-0.07 * L - 0.04 * L, -L, 0.08 * L, 2 * L);               // the main bar
          ctx.fillRect(-0.37 * L - 0.025 * L, -L, 0.05 * L, 2 * L);              // at the tail base
        } else [0.3, 0.0, -0.3].forEach(x => ctx.fillRect(x * L - 0.035 * L, -L, 0.07 * L, 2 * L));""")

open(P, 'w', encoding='utf-8').write(s)
print('ok', n0)
