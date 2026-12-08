import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n,c=1):
    global s
    if s.count(o)!=c: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
# long dorsal/anal ending in a trailing point past the tail base (paradise fish)
rep("""          else ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);""",
"""          else if (prof.trail) { ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal * 0.6), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.0), pX - prof.trail * L, -pd * 0.5 - D * prof.dorsal * 1.05); ctx.quadraticCurveTo(pX - prof.trail * 0.3 * L, -pd * 0.55, pX, -pd * 0.5); }   // paradise fish: rising to a long pointed rear tip that trails over the tail
          else ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);""")
rep("""          else ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);""",
"""          else if (prof.trail) { ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal * 0.6), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.0), pX - prof.trail * L, pd * 0.5 + D * prof.anal * 1.05); ctx.quadraticCurveTo(pX - prof.trail * 0.3 * L, pd * 0.55, pX, pd * 0.5); }
          else ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);""")
# two dorsal fins: the second one can run long and low toward the tail (rainbowfish)
rep("""          ctx.moveTo(-0.08 * L, -D * 0.45);
          ctx.quadraticCurveTo(-0.2 * L, -D * (0.5 + prof.dorsal * 0.9), -0.3 * L, -D * 0.36);""",
"""          if (prof.dorsal2Long) { ctx.moveTo(-0.06 * L, -D * 0.46); ctx.bezierCurveTo(-0.1 * L, -D * (0.5 + prof.dorsal * 0.85), pX + 0.12 * L, -D * (0.5 + prof.dorsal * 0.95), pX + 0.03 * L, -pd * 0.5 - D * prof.dorsal * 0.5); ctx.lineTo(pX + 0.06 * L, -pd * 0.5); }   // rainbowfish: long-based, low, reaching toward the tail
          else { ctx.moveTo(-0.08 * L, -D * 0.45);
          ctx.quadraticCurveTo(-0.2 * L, -D * (0.5 + prof.dorsal * 0.9), -0.3 * L, -D * 0.36); }""")
rep("""        tr_neon_rainbow: { pat: '', prof: { twoDorsal: true, depth: 0.38, dorsal: 0.3, anal: 0.3, analLong: true } },""",
"""        tr_neon_rainbow: { pat: 'rainbow_belly', dorsalEdgeW: 0.45, analEdge: '#e0443a', fins: { dorsal: '#dfe8f2', anal: '#dfe8f2', tail: '#dfe8f2', pelvic: '#dfe8f2' }, prof: { twoDorsal: true, dorsal2Long: true, depth: 0.38, dorsal: 0.24, anal: 0.26, analLong: true } },""")
rep("""        tr_sparkling_gourami: { pat: 'sparkle', finDots: true },""",
"""        tr_sparkling_gourami: { pat: 'sparkle', finDots: true, tailEdge: '#c8402e', tailEdgeW: 0.5, prof: { tail: 'spade', tailLen: 0.3, dorsal: 0.26, dorsalDx: -0.12, dorsalW: 0.7 } },""")
rep("""        tr_yoyo: { pat: 'yoyo', tailBands: 2 },""",
"""        tr_yoyo: { pat: 'yoyo', tailBands: 2, finBands: 2 },""")
rep("""        tr_dwarf_chain_loach: { pat: 'chain' },""",
"""        tr_dwarf_chain_loach: { pat: 'chain', lobeStreaks: 'rgba(43, 38, 34, 0.55)', fins: { tail: '#eef0ec', dorsal: '#eef0ec' } },""")
rep("""        kr_paradise_fish: { iris: '#c9a04a', upperIris: null, dorsalEdge: '#bfe0e6', analEdge: '#bfe0e6', tailSpots: '#9fd3e0', prof: { dorsalLong: true, dorsal: 0.32, anal: 0.4, depth: 0.4 } },""",
"""        kr_paradise_fish: { iris: '#c9a04a', upperIris: null, pat: 'paradise', dorsalEdge: '#bfe0e6', analEdge: '#bfe0e6', tailSpots: '#9fd3e0', prof: { dorsalLong: true, trail: 0.12, dorsal: 0.34, anal: 0.4, depth: 0.4 } },""")
rep("""        tr_odessa_barb: { dorsalSpot: null, finDots: true,""", """        tr_odessa_barb: { dorsalSpot: null, finDots: true, prof: { dorsal: 0.34, anal: 0.3 },""")
# patterns
rep("""          case 'nigripin':""",
"""          case 'paradise':   // paradise fish: faint dark bars down an olive-brown side
            bars([0.2, 0.08, -0.04, -0.16, -0.28, -0.4], 0.045, 'rgba(40, 30, 18, 0.22)');
            break;
          case 'rainbow_belly': {   // neon dwarf rainbow: silvery lower flank under the blue
            const sg = ctx.createLinearGradient(0, -D * 0.05, 0, D * 0.5); sg.addColorStop(0, 'rgba(226, 236, 245, 0)'); sg.addColorStop(1, 'rgba(226, 236, 245, 0.75)');
            rect(nx, pX, -D * 0.05, D * 0.5, sg); break; }
          case 'nigripin':""")
# yoyo: the dark marks join along the ridge of the back
rep("""          case 'yoyo': {   // dark Y and O shapes side by side
            ctx.strokeStyle = 'rgba(60, 58, 54, 0.88)';""",
"""          case 'yoyo': {   // dark Y and O shapes side by side, joined along the ridge of the back
            rect(0.36 * L, pX, -D, -D * 0.42, 'rgba(60, 58, 54, 0.75)');
            ctx.strokeStyle = 'rgba(60, 58, 54, 0.88)';""")
open(P,'w',encoding='utf-8').write(s); print('ok')
