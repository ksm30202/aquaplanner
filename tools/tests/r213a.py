p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

# bettas: dorsal fin set far back, two long blade-like ventral fins
rep("betta:      { depth: 0.30, belly: 1.0, tail: 'halfmoon', tailLen: 0.55, dorsal: 1.1, anal: 1.25, dorsalLong: true, analLong: true },",
    "betta:      { depth: 0.30, belly: 1.0, tail: 'halfmoon', tailLen: 0.55, dorsal: 1.1, anal: 1.25, dorsalLong: true, analLong: true, dorsalStart: -0.04, longPelvic: true },")
rep("""        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();""",
    """        if (prof.longPelvic) {   // bettas: long narrow ventral fins hanging under the chest
          ctx.moveTo(0.22 * L, D * 0.44 * b);
          ctx.quadraticCurveTo(0.12 * L, D * (0.5 * b + 0.5), 0.0 * L, D * (0.5 * b + 1.0));
          ctx.quadraticCurveTo(0.1 * L, D * (0.5 * b + 0.3), 0.15 * L, D * 0.46 * b);
        } else {
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b); }
        ctx.closePath();""")

rep("tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:",
    "tr_dwarf_gourami: ['#6fa8e8', '#86b9ea'], tr_chocolate_gourami: ['#6b3a22', '#80502f'], tr_pearl_gourami: ['#b9a88c', '#cdbf9f'],\n"
    "        tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:")

rep("        // dwarf cichlids and mbuna, checked against reference photos (r211)\n",
    "        // gouramis (r213): Trichogaster has long-based dorsal and anal fins; Trichopodus a small dorsal set well back and a very long anal fin\n"
    "        tr_dwarf_gourami: { pat: 'gourami_faint', dorsalEdge: '#e0603a', analEdge: '#e0603a', prof: { dorsalLong: true, dorsalStart: 0.12, dorsal: 0.26, anal: 0.36 } },\n"
    "        tr_honey_gourami: { prof: { dorsalLong: true, dorsalStart: 0.12, dorsal: 0.26, anal: 0.36 } },\n"
    "        tr_pearl_gourami: { pat: 'pearlg', tailSpots: '#f5f5f0', finPearls: true, prof: { dorsal: 0.3, dorsalDx: -0.1, dorsalW: 0.9, anal: 0.62 } },\n"
    "        tr_blue_gourami: { prof: { dorsal: 0.26, dorsalDx: -0.14, dorsalW: 0.8, anal: 0.56 } },\n"
    "        tr_chocolate_gourami: { pat: 'choco2', prof: { dorsalLong: true, dorsalStart: -0.02, dorsal: 0.2, anal: 0.4 } },\n"
    "        // dwarf cichlids and mbuna, checked against reference photos (r211)\n")

# pearl spots on the dorsal fin too
rep("        if (tr.finBlotch && sp._sex !== 'f') {",
    "        if (tr.finPearls) { const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';\n"
    "          for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(0.1 * L - k * 0.04 * L - r * 0.015 * L, -D * 0.5 - hh * (0.18 + 0.27 * r), Math.max(0.5, L * 0.006), 0, Math.PI * 2); ctx.fill(); }\n"
    "          ctx.restore(); }\n"
    "        if (tr.finBlotch && sp._sex !== 'f') {")

rep("          case 'flag':\n",
    """          case 'gourami_faint':   // powder-blue dwarf gourami: the red slanting lines are only just visible
            ctx.fillStyle = 'rgba(224, 96, 58, 0.2)';
            for (let i = 0; i < 9; i++) { const x = 0.32 * L - i * 0.09 * L; ctx.beginPath(); ctx.moveTo(x, -D * 0.6); ctx.lineTo(x + 0.018 * L, -D * 0.6); ctx.lineTo(x - 0.077 * L, D * 0.6); ctx.lineTo(x - 0.095 * L, D * 0.6); ctx.fill(); }
            break;
          case 'pearlg': {   // pearl gourami: small pearl spots all over, a black zig-zag line from the mouth through the eye to a spot at the tail base
            const og = ctx.createRadialGradient(0.26 * L, D * 0.34, 0, 0.26 * L, D * 0.34, 0.2 * L); og.addColorStop(0, 'rgba(232, 116, 42, 0.6)'); og.addColorStop(1, 'rgba(232, 116, 42, 0)');
            rect(nx, pX, -D, D, og);
            dots(130, 'rgba(248, 250, 252, 0.85)', 0.005, 0.009);
            ctx.strokeStyle = 'rgba(24, 24, 27, 0.8)'; ctx.lineWidth = Math.max(0.8, D * 0.05); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(nx - 0.01 * L, D * 0.04);
            for (let i = 1; i <= 16; i++) ctx.lineTo(nx - i * (0.9 * L / 16), D * (i % 2 ? -0.035 : 0.035));
            ctx.stroke(); blob(pX + 0.05 * L, 0, 0.022 * L, D * 0.07, 0, 'rgba(24, 24, 27, 0.85)');
            break; }
          case 'choco2':   // chocolate gourami: a few cream bars of uneven width, some of them broken off
            [[0.25, 0.022, -0.5, 0.5], [0.07, 0.045, -0.5, 0.5], [-0.1, 0.03, -0.5, 0.12], [-0.24, 0.04, -0.2, 0.5], [-0.4, 0.05, -0.3, 0.3]].forEach(([x, w, y0, y1]) => rect((x - w / 2) * L, (x + w / 2) * L, D * y0, D * y1, 'rgba(236, 220, 168, 0.85)'));
            break;
          case 'flag':
""")
open(p, 'w', encoding='utf8').write(s)
print('ok')
