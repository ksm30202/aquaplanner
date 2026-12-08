p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# --- colours
rep("tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:",
    "tr_ramirezi: ['#b7cfe0', '#efc08f'], tr_bolivian_ram: ['#cdb574', '#e7a9a0'], tr_apisto_cacatuoides: ['#b9ad96', '#f0752a'], tr_apisto_agassizii: ['#d6b760', '#f08a3c'],\n"
    "        tr_kribensis: ['#d9c68c', '#c9486a'], tr_demasoni: ['#3f7be8', '#16204a'], tr_red_zebra: ['#f0782a', '#f0782a'],\n"
    "        tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:")

# --- traits
rep("        tr_endlers_guppy: { tailEdge: '#ff7a1a',",
    "        // dwarf cichlids and mbuna, checked against reference photos (r211)\n"
    "        tr_ramirezi: { pat: 'ram2', dorsalEdge: '#ef4444', fins: { pelvic: '#e2574c' } },\n"
    "        tr_bolivian_ram: { pat: 'bolivian2', fins: { dorsal: '#d9c9a0', tail: '#e2d6b4', anal: '#e7a9a0', pelvic: '#e2574c' } },\n"
    "        tr_apisto_cacatuoides: { pat: 'cacatu', tailSpots: '#1f2937', finBlotch: '#1f2937', fins: { dorsal: '#f0752a', tail: '#f0752a', anal: '#d9c46a', pelvic: '#d9c46a' }, prof: { tail: 'lyre', tailLen: 0.26 } },\n"
    "        tr_apisto_agassizii: { pat: 'agassizii' },\n"
    "        tr_kribensis: { pat: 'krib2', fins: { dorsal: '#b9a57a', tail: '#ead9a0', pelvic: '#b0306a', anal: '#c9a9b8' } },\n"
    "        tr_electric_yellow: { spiny: false, dorsalEdgeW: 4.5 },\n"
    "        tr_demasoni: { pat: 'bands6', dorsalEdgeW: 1.6 },\n"
    "        tr_red_zebra: { dorsalEdge: null },\n"
    "        tr_endlers_guppy: { tailEdge: '#ff7a1a',")

# --- wider dorsal margin on request
rep("if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.045,", "if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.045 * (tr.dorsalEdgeW || 1),")

# --- dark blotches on the dorsal fin (cockatoo cichlid), drawn inside the fin
rep("        if (tr.finBands || tr.finDots) {",
    "        if (tr.finBlotch && sp._sex !== 'f') {\n"
    "          const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = tr.finBlotch;\n"
    "          for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(0.02 * L - k * 0.068 * L, -D * 0.5 - hh * (0.3 + (k % 2) * 0.22), 0.016 * L, hh * 0.13, -0.5, 0, Math.PI * 2); ctx.fill(); }\n"
    "          ctx.restore();\n"
    "        }\n"
    "        if (tr.finBands || tr.finDots) {")

# --- crest: fin-coloured lappets with a light outline, not dark needles
rep("            ctx.fillStyle = finStyle(0.9, k === 0 ? shade(finOf('dorsal'), -0.5) : finOf('dorsal')); ctx.fill(); ctx.stroke();",
    "            ctx.fillStyle = finStyle(0.9, k === 0 && tr.crest < 3 ? '#1f2937' : finOf('dorsal')); ctx.fill(); ctx.save(); ctx.lineWidth = Math.max(0.4, lw * 0.4); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.restore();")

# --- lyre tail
rep("        } else if (prof.tail === 'twin') {\n          ctx.moveTo(0, -pd * 0.4);",
    "        } else if (prof.tail === 'lyre') {   // squared tail whose top and bottom rays run out into points\n"
    "          ctx.moveTo(0, -pd * 0.45);\n"
    "          ctx.bezierCurveTo(-TL * 0.4, -H * 0.5, -TL * 0.9, -H * 0.48, -TL * 1.25, -H * 0.55);\n"
    "          ctx.quadraticCurveTo(-TL * 0.9, -H * 0.28, -TL * 0.9, 0);\n"
    "          ctx.quadraticCurveTo(-TL * 0.9, H * 0.28, -TL * 1.25, H * 0.55);\n"
    "          ctx.bezierCurveTo(-TL * 0.9, H * 0.48, -TL * 0.4, H * 0.5, 0, pd * 0.45);\n"
    "        } else if (prof.tail === 'twin') {\n          ctx.moveTo(0, -pd * 0.4);")
rep("(prof.tail === 'sword' ? 2.0 : 1.08)", "(prof.tail === 'sword' ? 2.0 : prof.tail === 'lyre' ? 1.3 : 1.08)")

# --- body patterns
rep("          case 'flag':\n",
    """          case 'ram2': {   // German blue ram: yellow head and breast, pale blue-spangled rear, pink belly, eye bar, flank blotch
            const yg = ctx.createLinearGradient(nx, 0, -0.02 * L, 0); yg.addColorStop(0, 'rgba(233, 201, 78, 0.95)'); yg.addColorStop(0.6, 'rgba(233, 201, 78, 0.7)'); yg.addColorStop(1, 'rgba(233, 201, 78, 0)');
            rect(nx, -0.02 * L, -D, D, yg);
            const pg = ctx.createRadialGradient(0.1 * L, D * 0.32, 0, 0.1 * L, D * 0.32, 0.17 * L); pg.addColorStop(0, 'rgba(232, 121, 154, 0.7)'); pg.addColorStop(1, 'rgba(232, 121, 154, 0)');
            rect(nx, pX, -D, D, pg);
            for (let i = 0; i < 46; i++) blob(pX + rnd() * L * 0.62, D * (-0.42 + rnd() * 0.82), L * 0.008, L * 0.008, 0, 'rgba(57, 169, 240, 0.9)');
            rect(0.385 * L, 0.34 * L, -D, D * 0.3, 'rgba(10, 10, 15, 0.85)');
            blob(0.04 * L, -D * 0.1, 0.04 * L, D * 0.13, 0, 'rgba(10, 10, 15, 0.82)');
            break; }
          case 'bolivian2': {   // Bolivian ram: tan-gold, yellow head and breast, eye bar, one flank spot, bars barely there
            const bg = ctx.createRadialGradient(0.3 * L, D * 0.12, 0, 0.3 * L, D * 0.12, 0.3 * L); bg.addColorStop(0, 'rgba(230, 195, 74, 0.8)'); bg.addColorStop(1, 'rgba(230, 195, 74, 0)');
            rect(nx, pX, -D, D, bg);
            bars([0.16, 0.04, -0.08, -0.2, -0.32], 0.05, 'rgba(60, 48, 30, 0.1)');
            rect(0.39 * L, 0.35 * L, -D, D * 0.25, 'rgba(10, 10, 15, 0.8)');
            blob(0.02 * L, -D * 0.04, 0.04 * L, D * 0.11, 0, 'rgba(10, 10, 15, 0.85)');
            break; }
          case 'cacatu': {   // cockatoo dwarf cichlid: grey-beige, one black side stripe, yellowish belly, a row of dashes below
            const yg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); yg.addColorStop(0, 'rgba(230, 207, 90, 0)'); yg.addColorStop(1, 'rgba(230, 207, 90, 0.75)');
            rect(nx, pX, D * 0.05, D * 0.5, yg);
            rect(0.3 * L, pX, -D * 0.065, D * 0.045, 'rgba(24, 22, 20, 0.8)');
            for (let x = 0.2 * L; x > pX + 0.04 * L; x -= 0.05 * L) rect(x, x - 0.028 * L, D * 0.17, D * 0.2, 'rgba(24, 22, 20, 0.45)');
            break; }
          case 'agassizii': {   // Agassiz's dwarf cichlid: one side stripe, no bars; orange back and breast, blue-green sheen below the stripe
            const og = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.05); og.addColorStop(0, 'rgba(236, 142, 48, 0.75)'); og.addColorStop(1, 'rgba(236, 142, 48, 0)');
            rect(nx, pX, -D * 0.5, -D * 0.05, og);
            const bg = ctx.createLinearGradient(0, D * 0.04, 0, D * 0.5); bg.addColorStop(0, 'rgba(160, 205, 214, 0.75)'); bg.addColorStop(1, 'rgba(160, 205, 214, 0.25)');
            rect(0.25 * L, pX, D * 0.04, D * 0.5, bg);
            for (let r = 0; r < 3; r++) for (let x = 0.2 * L; x > pX + 0.03 * L; x -= 0.045 * L) blob(x - r * 0.02 * L, D * (0.12 + r * 0.1), L * 0.007, L * 0.007, 0, 'rgba(60, 190, 196, 0.85)');
            rect(0.32 * L, pX, -D * 0.06, D * 0.05, 'rgba(24, 22, 20, 0.82)');
            break; }
          case 'krib2': {   // kribensis: brown back, dark stripes along the ridge and the mid-side, cream flank, cherry belly, yellow cheek
            const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.08); tg.addColorStop(0, 'rgba(107, 90, 60, 0.9)'); tg.addColorStop(1, 'rgba(107, 90, 60, 0)');
            rect(nx, pX, -D * 0.5, -D * 0.08, tg);
            const kg = ctx.createRadialGradient(0.02 * L, D * 0.3, 0, 0.02 * L, D * 0.3, 0.19 * L); kg.addColorStop(0, 'rgba(214, 40, 110, 0.92)'); kg.addColorStop(0.55, 'rgba(214, 40, 110, 0.6)'); kg.addColorStop(1, 'rgba(214, 40, 110, 0)');
            rect(nx, pX, -D, D, kg);
            const cg = ctx.createRadialGradient(0.36 * L, D * 0.16, 0, 0.36 * L, D * 0.16, 0.1 * L); cg.addColorStop(0, 'rgba(240, 200, 70, 0.8)'); cg.addColorStop(1, 'rgba(240, 200, 70, 0)');
            rect(nx, 0.2 * L, -D, D, cg);
            rect(0.44 * L, pX, -D * 0.075, D * 0.045, 'rgba(43, 33, 24, 0.85)');
            rect(0.3 * L, pX, -D * 0.44, -D * 0.36, 'rgba(43, 33, 24, 0.6)');
            break; }
          case 'bands6':   // demasoni: six broad near-black bars as wide as the blue between them
            bars([0.31, 0.19, 0.07, -0.05, -0.17, -0.29, -0.41], 0.062, 'rgba(14, 19, 52, 0.92)');
            break;
          case 'flag':
""")
open(p, 'w', encoding='utf8').write(s)
print('ok')
