p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

# --- body height per species (measured body depth: bristlenose 0.19, clown pleco 0.23, otocinclus 0.17, hillstream loach 0.13)
rep("""        const belly = oto ? 0.1 * L : 0.115 * L;
        const hump = oto ? -0.12 * L : -0.2 * L;""",
    """        const hill = sp.id === 'tr_hillstream', clown = sp.id === 'tr_clown_pleco';
        const belly = (oto ? 0.075 : hill ? 0.06 : longfin ? 0.085 : clown ? 0.095 : 0.115) * L;
        const hump = (oto ? -0.095 : hill ? -0.075 : longfin ? -0.115 : clown ? -0.14 : -0.2) * L;
        const fs = oto ? 0.7 : hill ? 0.6 : 1;   // fin size""")
rep("        const finFill = (a) => mixColor(fin, body, 0.25, a);",
    "        const finFill = (a) => oto ? mixColor('#d8d3c0', body, 0.1, a * 0.6) : mixColor(fin, body, 0.25, a);   // otocinclus: clear fins\n"
    "        const finLine = () => { if (!oto) return; ctx.strokeStyle = 'rgba(100, 100, 90, 0.45)'; ctx.lineWidth = Math.max(0.4, lw * 0.6); ctx.stroke(); };\n"
    "        const bandFin = (n) => { if (!clown) return; ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(232, 160, 70, 0.9)'; ctx.lineWidth = L * 0.02; for (let i = 1; i <= n; i++) { ctx.beginPath(); ctx.arc(0, 0, L * 0.075 * i, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); };   // clown pleco: the orange bands run on across the fins")

# tail
rep("""        ctx.fillStyle = finFill(longfin ? 0.62 : 0.85);
        ctx.fill();
        ctx.restore();

        // dorsal sail, adipose spine, anal""",
    """        ctx.fillStyle = finFill(longfin ? 0.62 : 0.85);
        ctx.fill(); finLine(); bandFin(3);
        ctx.restore();

        // dorsal sail, adipose spine, anal""")
# dorsal: long-fin form trails backward instead of standing straight up; others scale with fs
rep("""          ctx.bezierCurveTo(0.05 * L, -0.55 * L, -0.25 * L, -0.62 * L + Math.sin(phase) * 0.02 * L, -0.38 * L, -0.5 * L);
          ctx.quadraticCurveTo(-0.22 * L, -0.25 * L, -0.15 * L, hump * 0.75);
        } else {
          ctx.quadraticCurveTo(0.04 * L, hump - 0.16 * L, -0.12 * L, hump - 0.13 * L);
          ctx.lineTo(-0.14 * L, hump * 0.75);
        }
        ctx.closePath();
        ctx.fillStyle = finFill(longfin ? 0.6 : 0.85);
        ctx.fill();""",
    """          ctx.bezierCurveTo(0.06 * L, -0.34 * L, -0.2 * L, -0.4 * L + Math.sin(phase) * 0.02 * L, -0.5 * L, -0.3 * L);
          ctx.quadraticCurveTo(-0.3 * L, -0.2 * L, -0.15 * L, hump * 0.75);
        } else {
          ctx.quadraticCurveTo(0.04 * L, hump - 0.16 * L * fs, -0.12 * L, hump - 0.13 * L * fs);
          ctx.lineTo(-0.14 * L, hump * 0.75);
        }
        ctx.closePath();
        ctx.fillStyle = finFill(longfin ? 0.6 : 0.85);
        ctx.fill(); finLine();
        if (clown) { ctx.save(); ctx.translate(0, hump); bandFin(2); ctx.restore(); }""")

# body marks
rep("""          ctx.fillStyle = 'rgba(31, 41, 55, 0.85)';
          ctx.fillRect(-0.5 * L, -0.035 * L, L, 0.035 * L);
          ctx.fillStyle = shade(body, -0.45, 0.6);
          ctx.fillRect(-0.5 * L, hump, L, 0.05 * L);""",
    """          // olive-brown mottled back, white belly, one black stripe from the snout through the eye to a blotch at the tail base
          ctx.fillStyle = 'rgba(250, 250, 245, 0.92)'; ctx.fillRect(-0.5 * L, 0.012 * L, L, belly);
          for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(-0.42 * L + rnd() * 0.85 * L, hump + rnd() * (-0.03 * L - hump), L * (0.012 + rnd() * 0.014), L * 0.008, rnd() * 3, 0, Math.PI * 2); ctx.fillStyle = shade(body, -0.45, 0.5); ctx.fill(); }
          ctx.fillStyle = 'rgba(24, 24, 27, 0.88)';
          ctx.fillRect(-0.5 * L, -0.022 * L, L, 0.034 * L);
          ctx.beginPath(); ctx.ellipse(pedX + 0.02 * L, -0.005 * L, 0.03 * L, 0.028 * L, 0, 0, Math.PI * 2); ctx.fill();""")
rep("""        } else if (!oto && body !== '#facc15') {
          for (let i = 0; i < 40; i++) {""",
    """        } else if (hill) {   // hillstream loach: dark brown net of short wavy lines on golden tan, darker lines along the side
          ctx.strokeStyle = 'rgba(58, 46, 34, 0.8)'; ctx.lineWidth = Math.max(0.5, L * 0.008); ctx.lineCap = 'round';
          for (let i = 0; i < 46; i++) { const x = -0.44 * L + rnd() * 0.9 * L, y = hump + rnd() * (belly * 0.5 - hump), a = rnd() * Math.PI, r = L * (0.012 + rnd() * 0.014);
            ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r * 0.6); ctx.quadraticCurveTo(x + (rnd() - 0.5) * r, y + (rnd() - 0.5) * r, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6); ctx.stroke(); }
          ctx.lineWidth = Math.max(0.6, L * 0.01); [-0.012, 0.016].forEach(y => { ctx.beginPath(); ctx.moveTo(0.3 * L, y * L); ctx.lineTo(pedX, y * L * 0.5 - 0.008 * L); ctx.stroke(); });
        } else if (!oto && body !== '#facc15') {
          for (let i = 0; i < 40; i++) {""")

# paired fins: smaller and clear on the otocinclus, broad rounded fans on the hillstream loach
rep("        [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]].forEach(([x0, x1, sz], fi) => {",
    "        (hill ? [[0.34, 0.1, 0.2], [0.06, -0.14, 0.17]] : oto ? [[0.3, 0.12, 0.1], [-0.02, -0.12, 0.08]] : [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]]).forEach(([x0, x1, sz], fi) => {")
rep("""          ctx.strokeStyle = shade(fin, -0.4, 0.8);
          ctx.lineWidth = lw * 1.4;
          ctx.beginPath();
          ctx.moveTo(x0 * L, belly - 0.01 * L);
          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.stroke(); ctx.restore();""",
    """          finLine();
          if (hill) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(58, 46, 34, 0.75)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(x0 * L - 0.02 * L - k * (x0 - x1) * L / 6.5, belly + sz * (0.3 + 0.03 * k) * L, Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
          if (!oto && !hill) {   // a stout leading spine (plecos); the otocinclus and the hillstream loach have none to show
          ctx.strokeStyle = shade(fin, -0.4, 0.8);
          ctx.lineWidth = lw * 1.4;
          ctx.beginPath();
          ctx.moveTo(x0 * L, belly - 0.01 * L);
          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.stroke(); }
          ctx.restore();""")

# bristles: on the front edge of the snout, pointing forward and up — not a crest over the head
rep("""            const bx = 0.47 * L - f * 0.17 * L;
            const by = 0.0 * L - f * 0.11 * L;
            const ang = -0.6 - f * 0.6 + Math.sin(phase + k) * 0.08;""",
    """            const bx = 0.5 * L - f * 0.1 * L;
            const by = 0.04 * L - f * 0.085 * L;
            const ang = 0.25 - f * 1.1 + Math.sin(phase + k) * 0.08;""")
rep("tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:", "tr_otocinclus: ['#8c7d55', '#d8d3c0'], tr_clown_pleco: ['#3b2a1a', '#4a3524'],\n        tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo:")
open(p, 'w', encoding='utf8').write(s)
print('ok')
