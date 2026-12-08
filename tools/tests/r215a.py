p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

def setcol(id, c, f):
    global s
    import re
    m = re.search(r"(id: '" + id + r"'.*?color: )'#[0-9a-f]+', finColor: '#[0-9a-f]+'", s)
    assert m, id
    s = s[:m.start()] + m.group(1) + "'" + c + "', finColor: '" + f + "'" + s[m.end():]

setcol('sh_cherry', '#d5281f', '#e2493d')
setcol('sh_blue_velvet', '#4f9be8', '#8cc0f0')
setcol('sh_blue_bolt', '#2f8fe0', '#e6f1fa')
setcol('sh_kr_shrimp', '#8c8468', '#a89f80')
setcol('sh_pinocchio', '#cfe0c8', '#d8322a')
setcol('sh_kr_palaemon', '#bdb7a2', '#a8a28a')
setcol('sh_kr_river_prawn', '#8f8a72', '#6f7a70')

rep("""        const banded = ['sh_crs', 'sh_blue_bolt', 'sh_pinocchio'].includes(sp.id);
        const translucent = sp.id === 'sh_amano' || sp.id === 'sh_pinocchio';
        const P = (s) => ({ x: 0.36 * L - s * 0.72 * L, y: -0.02 * L + Math.pow(Math.max(0, s - 0.35), 2) * 0.55 * L * (cray ? 0.35 : 1) });
        const TH = (s) => L * (cray ? 0.15 : 0.11) * (s < 0.4 ? 1 : 1 - (s - 0.4) * 0.95);""",
    """        const banded = sp.id === 'sh_crs';
        const id = sp.id, prawn = id === 'sh_kr_river_prawn', cpo = id === 'sh_cpo', pino = id === 'sh_pinocchio', pal = id === 'sh_kr_palaemon';
        // how see-through the shell is: glass shrimps and the wild Korean shrimps are clear, the coloured dwarf shrimps opaque
        const tA = { sh_amano: 0.6, sh_pinocchio: 0.52, sh_kr_palaemon: 0.58, sh_kr_shrimp: 0.72, sh_kr_river_prawn: 0.72, sh_blue_velvet: 0.86 }[id] || 1;
        const translucent = tA < 0.8;
        const P = (s) => ({ x: 0.36 * L - s * 0.72 * L, y: -0.02 * L + Math.pow(Math.max(0, s - 0.35), 2) * 0.55 * L * (cray ? 0.35 : 1) });
        const TH = (s) => L * (prawn ? 0.115 : cray ? 0.15 : pino ? 0.092 : 0.11) * (s < 0.4 ? 1 : 1 - (s - 0.4) * 0.95);""")

# crayfish claws: slim on the dwarf crayfish; the river prawn has long thin second legs with small pincers instead
rep("""        if (cray) {
          [0, 1].forEach(k => {""",
    """        if (prawn) {
          [0, 1].forEach(k => {   // long, thin second legs reaching forward, small slim pincers
            const p = P(0.06), ex = 0.98 * L + k * 0.05 * L, ey = 0.08 * L + k * 0.06 * L;
            ctx.strokeStyle = shade(acc, -0.1 * k, 0.9); ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p.x, p.y + 0.07 * L); ctx.quadraticCurveTo(0.55 * L, 0.2 * L + k * 0.03 * L, ex, ey); ctx.stroke();
            ctx.lineWidth = Math.max(0.6, L * 0.011);
            ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.09 * L, ey - 0.025 * L); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.085 * L, ey + 0.012 * L); ctx.stroke();
          });
        } else if (cray) {
          const cs = cpo ? 0.6 : 1;   // the dwarf crayfish has short, slim claws
          [0, 1].forEach(k => {""")
rep("""            ctx.strokeStyle = shade(col, -0.1);
            ctx.lineWidth = L * 0.035;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 0.06 * L);
            ctx.quadraticCurveTo(0.5 * L, 0.14 * L + k * 0.03 * L, cx - 0.1 * L, cy);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx, cy, 0.14 * L, 0.055 * L, -0.1, 0, Math.PI * 2);""",
    """            ctx.strokeStyle = shade(col, -0.1);
            ctx.lineWidth = L * 0.035 * (cpo ? 0.6 : 1);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 0.06 * L);
            ctx.quadraticCurveTo(0.5 * L, 0.14 * L + k * 0.03 * L, cx - 0.14 * L * cs + 0.04 * L, cy);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx - (1 - cs) * 0.08 * L, cy, 0.14 * L * cs, 0.055 * L * cs * (cpo ? 0.75 : 1), -0.1, 0, Math.PI * 2);""")
rep("""            ctx.moveTo(cx + 0.02 * L, cy);
            ctx.lineTo(cx + 0.15 * L, cy - 0.005 * L);""",
    """            ctx.moveTo(cx - (1 - cs) * 0.08 * L + 0.02 * L * cs, cy);
            ctx.lineTo(cx - (1 - cs) * 0.08 * L + 0.15 * L * cs, cy - 0.005 * L);""")

# tail fan: broad on crayfish
rep("""        [-0.5, 0, 0.5].forEach(k => {
          ctx.beginPath();
          ctx.ellipse(-0.07 * L, k * 0.05 * L, 0.09 * L, 0.03 * L, k * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = mixColor(col, acc, 0.35, translucent ? 0.55 : 0.85);
          ctx.fill();
        });""",
    """        (cray && !prawn ? [-0.75, -0.25, 0.25, 0.75] : [-0.5, 0, 0.5]).forEach(k => {
          ctx.beginPath();
          ctx.ellipse(-0.07 * L, k * 0.05 * L, (cray && !prawn ? 0.1 : 0.09) * L, (cray && !prawn ? 0.04 : 0.03) * L, k * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = mixColor(col, acc, 0.35, 0.85 * tA);
          ctx.fill();
          if (pino) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(216, 50, 42, 0.85)'; ctx.fillRect(-0.18 * L, -0.2 * L, 0.05 * L, 0.4 * L); ctx.restore(); }   // red tips on the tail fan
        });""")

rep("""        bg.addColorStop(0, shade(col, -0.25, translucent ? 0.6 : 0.95));
        bg.addColorStop(0.5, mixColor(col, col, 0, translucent ? 0.45 : 0.92));
        bg.addColorStop(1, shade(col, 0.35, translucent ? 0.55 : 0.92));""",
    """        bg.addColorStop(0, shade(col, -0.25, 0.95 * tA));
        bg.addColorStop(0.5, mixColor(col, col, 0, 0.92 * tA * (translucent ? 0.85 : 1)));
        bg.addColorStop(1, shade(col, 0.35, 0.92 * tA));""")

# per-species markings inside the shell
rep("""        if (sp.id === 'sh_amano') {
          for (let s = 0.1; s < 0.95; s += 0.05) {
            const p = P(s);
            ctx.beginPath();
            ctx.arc(p.x, p.y + TH(s) * 0.3, Math.max(0.5, L * 0.008), 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(120, 53, 15, 0.8)';
            ctx.fill();
          }
        }""",
    """        const along = (off, wd, c, s0 = 0, s1 = 1) => {   // a line along the body at a fraction of its half-height (+ toward the back)
          ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath();
          for (let i = Math.round(s0 * S); i <= Math.round(s1 * S); i++) { const q = P(i / S), t = top[i], x = q.x + (t.x - q.x) * off, y = q.y + (t.y - q.y) * off; i === Math.round(s0 * S) ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
          ctx.stroke();
        };
        if (sp.id === 'sh_amano') {   // two rows of red-brown dashes and a pale line along the back
          for (let s = 0.1; s < 0.95; s += 0.05) {
            const p = P(s);
            [0.3, -0.25].forEach((o, r) => { ctx.beginPath(); ctx.ellipse(p.x, p.y - TH(s) * o, Math.max(0.6, L * (r ? 0.007 : 0.011)), Math.max(0.5, L * 0.006), 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(120, 53, 15, 0.75)'; ctx.fill(); });
          }
          along(0.95, L * 0.03, 'rgba(250, 245, 230, 0.6)', 0.02, 0.92);
        }
        if (id === 'sh_yellow') along(1, L * 0.09, 'rgba(255, 243, 176, 0.92)', 0, 0.95);   // the golden back stripe
        if (id === 'sh_blue_bolt') {   // blue head fading to white over the abdomen, no bands
          const a = P(0.25), b2 = P(0.72), fg = ctx.createLinearGradient(a.x, 0, b2.x, 0); fg.addColorStop(0, 'rgba(244, 248, 251, 0)'); fg.addColorStop(1, 'rgba(244, 248, 251, 0.97)');
          ctx.fillStyle = fg; ctx.fillRect(-L, -L, 2 * L, 2 * L);
        }
        if (id === 'sh_kr_shrimp' || prawn) {   // fine dark mottling, a pale line along the back
          const rr = seededRandom(id);
          for (let i = 0; i < 40; i++) { const s0 = rr() * 0.95, q = P(s0); ctx.beginPath(); ctx.arc(q.x, q.y + (rr() - 0.5) * 1.6 * TH(s0), Math.max(0.4, L * (0.004 + rr() * 0.005)), 0, Math.PI * 2); ctx.fillStyle = 'rgba(74, 67, 50, 0.55)'; ctx.fill(); }
          if (!prawn) along(0.95, L * 0.022, 'rgba(217, 207, 168, 0.75)', 0.02, 0.9);
        }
        if (pino) along(0.05, L * 0.012, 'rgba(216, 50, 42, 0.85)', 0.3, 0.95);   // one thin red line along the side
        if (pal) {   // stripe shrimp: slanted dark lines on the head shield, a narrow band at each abdominal joint
          ctx.strokeStyle = 'rgba(46, 42, 34, 0.75)'; ctx.lineWidth = Math.max(0.6, L * 0.01);
          [0.06, 0.15, 0.25].forEach(s0 => { const q = P(s0); ctx.beginPath(); ctx.moveTo(q.x + 0.03 * L, q.y - TH(s0) * 0.9); ctx.lineTo(q.x - 0.05 * L, q.y + TH(s0) * 0.7); ctx.stroke(); });
          ctx.lineWidth = Math.max(0.7, L * 0.013);
          [0.4, 0.52, 0.63, 0.73, 0.82, 0.9].forEach(s0 => { const i = Math.round(s0 * S); ctx.beginPath(); ctx.moveTo(top[i].x, top[i].y); ctx.quadraticCurveTo(P(s0).x - 0.02 * L, P(s0).y, bot[i].x, bot[i].y); ctx.stroke(); });
        }
        if (cpo) { along(0.62, L * 0.02, 'rgba(181, 85, 26, 0.8)', 0.02, 0.92); along(0.12, L * 0.016, 'rgba(181, 85, 26, 0.6)', 0.05, 0.9); }   // two darker lines along the back""")

# rostrum: long thin red spike on the pinocchio shrimp, long straight one on the stripe shrimp and the river prawn
rep("""        ctx.fillStyle = mixColor(col, '#ffffff', 0.1, 0.9);
        ctx.beginPath();
        ctx.moveTo(head.x, head.y - TH(0) * 0.45);
        ctx.lineTo(head.x + (cray ? 0.08 : 0.17) * L, head.y - TH(0) * (cray ? 0.3 : 0.7));
        ctx.lineTo(head.x, head.y - TH(0) * 0.05);
        ctx.fill();""",
    """        ctx.fillStyle = pino ? 'rgba(216, 50, 42, 0.95)' : mixColor(col, '#ffffff', 0.1, 0.9);
        const rl = pino ? 0.36 : (pal || prawn) ? 0.24 : cray ? 0.08 : 0.17, rh = pino ? 1.05 : (pal || prawn) ? 0.55 : cray ? 0.3 : 0.7;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y - TH(0) * (pino ? 0.35 : 0.45));
        ctx.lineTo(head.x + rl * L, head.y - TH(0) * rh);
        ctx.lineTo(head.x, head.y - TH(0) * (pino ? 0.2 : 0.05));
        ctx.fill();
        if (pal) {   // long thin clawed front legs
          ctx.strokeStyle = shade(col, -0.35, 0.8); ctx.lineWidth = Math.max(0.6, L * 0.009);
          [0, 1].forEach(k => { const q = P(0.08 + k * 0.04), ex = head.x + (0.16 + k * 0.04) * L, ey = head.y + TH(0) * (1.9 + k * 0.3);
            ctx.beginPath(); ctx.moveTo(q.x, q.y + TH(0) * 0.7); ctx.quadraticCurveTo(q.x + 0.06 * L, ey + 0.03 * L, ex, ey); ctx.lineTo(ex + 0.04 * L, ey - 0.012 * L); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.038 * L, ey + 0.008 * L); ctx.stroke(); });
        }""")
open(p, 'w', encoding='utf8').write(s)
print('ok')
