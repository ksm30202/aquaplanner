import re
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

def setcol(id, c, f):
    global s
    m = re.search(r"(id: '" + id + r"'.*?color: )'#[0-9a-f]+', finColor: '#[0-9a-f]+'", s)
    assert m, id
    s = s[:m.start()] + m.group(1) + "'" + c + "', finColor: '" + f + "'" + s[m.end():]

def setdome(id, new):
    global s
    m = re.search(r"(id: '" + id + r"'.*?)dome: [^}]*?(\s*\})", s)
    assert m, id
    s = s[:m.start()] + m.group(1) + new + m.group(2) + s[m.end():]

setcol('tt_common_musk', '#3f3a32', '#57534e')
setcol('tt_razorback', '#9a7650', '#c9bda6')
setcol('tt_terrapin', '#6b6a62', '#d4d4cf')
setcol('tt_map_turtle', '#7a6a3e', '#2f3327')
setcol('tt_pink_belly', '#5a4a3a', '#7d7f7a')
setcol('tt_softshell', '#6f6f4a', '#8a8a62')
setdome('tt_common_musk', "dome: 0.32, stripe: '#efe08a', snout: true")
setdome('tt_razorback', "dome: 0.42, tent: true, skinDots: true, noStripes: true, streaks: true")
setdome('tt_terrapin', "dome: 0.28, rings: true, brackish: true, skinDots: true, noStripes: true, lip: true, knobs: 'low'")
setdome('tt_map_turtle', "dome: 0.27, knobs: 'high', serrated: true, map: true, lines: '#e8d04a', crescent: true")
setdome('tt_pink_belly', "dome: 0.22, belly: '#e8686a', pinkRim: true, longNeck: true, oneStripe: '#efe08a', jaw: '#e8686a', noStripes: true")
setdome('tt_softshell', "dome: 0.12, soft: true, snorkel: true, longNeck: true, flippers: true, belly: '#e9dfb8', noStripes: true, eyeLines: true")

# --- skin spots on the limbs, drawn by limb()
rep("""          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw; ctx.stroke();
          ctx.restore();
        };""",
    """          ctx.fill();
          if (sp.skinDots || sp.lines || sp.jaw) { ctx.save(); ctx.clip();   // spotted or yellow-lined skin
            if (sp.skinDots) { ctx.fillStyle = 'rgba(24, 22, 20, 0.7)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(len * (0.05 + i * 0.11), (i % 3 - 1) * L * 0.018, Math.max(0.4, L * 0.007), 0, Math.PI * 2); ctx.fill(); } }
            if (sp.lines) { ctx.strokeStyle = sp.lines; ctx.lineWidth = Math.max(0.4, L * 0.006); [-0.02, 0, 0.02].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y * L); ctx.lineTo(len, y * L); ctx.stroke(); }); }
            if (sp.jaw) { ctx.fillStyle = sp.jaw; ctx.globalAlpha = 0.55; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(len * (0.2 + i * 0.16), L * 0.01, Math.max(0.5, L * 0.012), 0, Math.PI * 2); ctx.fill(); } }
            ctx.restore(); }
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw; ctx.stroke();
          ctx.restore();
        };""")

# --- head: softshell snorkel, pointed musk snout; per-species head marks
rep("""        else ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();""",
    """        else if (sp.snorkel) { ctx.ellipse(hx, hy, L * 0.08, L * 0.045, 0, 0, Math.PI * 2); ctx.moveTo(hx + L * 0.06, hy - L * 0.012); ctx.lineTo(hx + L * 0.15, hy - L * 0.008); ctx.lineTo(hx + L * 0.15, hy + L * 0.008); ctx.lineTo(hx + L * 0.06, hy + L * 0.016); }   // softshell: long tube-like snout
        else if (sp.snout) { ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2); ctx.moveTo(hx + L * 0.06, hy - L * 0.035); ctx.lineTo(hx + L * 0.115, hy + L * 0.005); ctx.lineTo(hx + L * 0.06, hy + L * 0.04); }
        else ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        { ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2); ctx.clip();
          if (sp.skinDots) { ctx.fillStyle = 'rgba(24, 22, 20, 0.72)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(hx + L * (-0.07 + (i * 37 % 13) / 13 * 0.13), hy + L * (-0.05 + (i * 23 % 11) / 11 * 0.09), Math.max(0.4, L * 0.006), 0, Math.PI * 2); ctx.fill(); } }
          if (sp.lines) { ctx.strokeStyle = sp.lines; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = -2; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(hx - L * 0.09, hy + i * L * 0.016); ctx.lineTo(hx + L * 0.07, hy + i * L * 0.016 - L * 0.005); ctx.stroke(); } }
          if (sp.lip) { ctx.strokeStyle = 'rgba(24, 22, 20, 0.85)'; ctx.lineWidth = Math.max(0.6, L * 0.01); ctx.beginPath(); ctx.moveTo(hx + L * 0.01, hy + L * 0.018); ctx.lineTo(hx + L * 0.08, hy + L * 0.012); ctx.stroke(); }
          if (sp.oneStripe) { ctx.strokeStyle = sp.oneStripe; ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.beginPath(); ctx.moveTo(hx + L * 0.085, hy - L * 0.008); ctx.lineTo(hx - L * 0.09, hy - L * 0.02); ctx.stroke(); }
          if (sp.jaw) { ctx.strokeStyle = sp.jaw; ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.beginPath(); ctx.moveTo(hx + L * 0.07, hy + L * 0.03); ctx.lineTo(hx - L * 0.09, hy + L * 0.035); ctx.stroke(); }
          if (sp.eyeLines) { ctx.strokeStyle = 'rgba(30, 30, 20, 0.6)'; ctx.lineWidth = Math.max(0.4, L * 0.005); [-0.01, 0.006, 0.02].forEach(d => { ctx.beginPath(); ctx.moveTo(hx + L * 0.02, hy - L * 0.012 + d * L * 0.5); ctx.lineTo(hx - L * 0.09, hy + d * L * 1.6); ctx.stroke(); }); }
          if (sp.crescent) { ctx.strokeStyle = '#f2d64a'; ctx.lineWidth = Math.max(0.7, L * 0.013); ctx.beginPath(); ctx.arc(hx + L * 0.025, hy - L * 0.012, L * 0.032, Math.PI * 0.55, Math.PI * 1.25); ctx.stroke(); }
          ctx.restore(); }""")
rep("        if (!sp.flatHead) {\n          ctx.beginPath(); ctx.moveTo(hx - L * 0.09",
    "        if (!sp.flatHead && !sp.noStripes && !sp.lines) {\n          ctx.beginPath(); ctx.moveTo(hx - L * 0.09")

# --- carapace: tent-shaped (razorback), knobbed keel (map turtle, terrapin), smooth leathery disc (softshell)
rep("""        if (sp.keel) { ctx.quadraticCurveTo(cx - S * 0.4, -dome * 0.9, cx, -dome); ctx.quadraticCurveTo(cx + S * 0.4, -dome * 0.9, cx + S * 0.5, dome * 0.06); }
        else ctx.bezierCurveTo(cx - S * 0.46, -dome * 1.25, cx + S * 0.46, -dome * 1.25, cx + S * 0.5, dome * 0.06);""",
    """        if (sp.tent) { ctx.lineTo(cx - S * 0.36, -dome * 0.55); ctx.lineTo(cx - S * 0.02, -dome * 1.02); ctx.lineTo(cx + S * 0.34, -dome * 0.55); ctx.lineTo(cx + S * 0.5, dome * 0.06); }   // razorback: straight sloping sides to a sharp ridge
        else if (sp.keel) { ctx.quadraticCurveTo(cx - S * 0.4, -dome * 0.9, cx, -dome); ctx.quadraticCurveTo(cx + S * 0.4, -dome * 0.9, cx + S * 0.5, dome * 0.06); }
        else if (sp.soft) { ctx.bezierCurveTo(cx - S * 0.56, -dome * 1.1, cx + S * 0.5, -dome * 1.3, cx + S * 0.52, dome * 0.06); }
        else ctx.bezierCurveTo(cx - S * 0.46, -dome * 1.25, cx + S * 0.46, -dome * 1.25, cx + S * 0.5, dome * 0.06);
        if (sp.serrated) { ctx.lineTo(cx - S * 0.5, dome * 0.06); for (let k = 0; k < 4; k++) ctx.lineTo(cx - S * (0.5 + (k % 2 ? 0 : 0.035)), dome * (0.06 - k * 0.12)); }   // saw-edged rear rim""")
rep("""        ctx.strokeStyle = shade(shell, -0.45, 0.8); ctx.lineWidth = Math.max(0.5, L * 0.01);
        ctx.beginPath(); ctx.ellipse(cx, dome * 0.06, S * 0.42, dome * 0.85, 0, Math.PI, 0); ctx.stroke();
        [-0.18, 0.02, 0.22].forEach(k => { ctx.beginPath(); ctx.moveTo(cx + S * k, -dome * 1.1); ctx.lineTo(cx + S * (k - 0.04), dome * 0.05); ctx.stroke(); });""",
    """        ctx.strokeStyle = sp.streaks ? 'rgba(59, 42, 28, 0.85)' : shade(shell, -0.45, 0.8); ctx.lineWidth = Math.max(0.5, L * 0.01);
        if (sp.soft) {   // no scutes: a smooth leathery disc, a soft rim and a few dark freckles
          ctx.fillStyle = shade(shell, 0.12, 0.6); ctx.fillRect(cx - S, dome * -0.05, S * 2, dome * 0.2);
          ctx.fillStyle = 'rgba(40, 40, 28, 0.45)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.38 + (i * 37 % 19) / 19 * 0.76), -dome * (0.2 + (i * 13 % 7) / 7 * 0.6), Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); }
        } else {
        ctx.beginPath(); ctx.ellipse(cx, dome * 0.06, S * 0.42, dome * 0.85, 0, Math.PI, 0); ctx.stroke();
        [-0.18, 0.02, 0.22].forEach(k => { ctx.beginPath(); ctx.moveTo(cx + S * k, -dome * 1.1); ctx.lineTo(cx + S * (k - 0.04), dome * 0.05); ctx.stroke(); });
        }
        if (sp.streaks) { ctx.strokeStyle = 'rgba(59, 42, 28, 0.5)'; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = 0; i < 14; i++) { const x = cx + S * (-0.4 + i * 0.06); ctx.beginPath(); ctx.moveTo(x, -dome * 0.95); ctx.lineTo(x + S * 0.03 * Math.sin(i), dome * 0.02); ctx.stroke(); } }   // dark radiating streaks on the scutes""")
rep("if (sp.map) { ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.35 + i * 0.13), -dome * 0.45, L * 0.04, 0, Math.PI * 1.4); ctx.stroke(); } }",
    "if (sp.map) { ctx.strokeStyle = 'rgba(217, 169, 74, 0.7)'; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(cx + S * (-0.38 + i * 0.125 + j * 0.06), -dome * (0.3 + j * 0.35), L * (0.03 + j * 0.008), j * 1.3, Math.PI * (1.2 + j * 0.5) + j * 1.3); ctx.stroke(); } }   // fine yellow map lines")
rep("""        if (sp.redRim) {""",
    """        if (sp.knobs) {   // dark knobs along the keel: tall points on the map turtle, low bumps on the terrapin
          const hi = sp.knobs === 'high'; ctx.fillStyle = hi ? '#1f1d16' : shade(shell, -0.35);
          [-0.24, -0.08, 0.08, 0.24].forEach(k => { const x = cx + S * k, y = -dome * (1 - Math.pow(k / 0.52, 2)) * 0.98 - (hi ? 0 : dome * 0.02);
            ctx.beginPath(); ctx.moveTo(x - S * 0.05, y + dome * 0.08); ctx.lineTo(x + S * 0.01, y - dome * (hi ? 0.26 : 0.1)); ctx.lineTo(x + S * 0.05, y + dome * 0.08); ctx.closePath(); ctx.fill(); });
        }
        if (sp.pinkRim) { ctx.strokeStyle = 'rgba(232, 104, 106, 0.95)'; ctx.lineWidth = Math.max(0.9, L * 0.02); ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.07); ctx.lineTo(cx + S * 0.48, dome * 0.07); ctx.stroke(); }   // the pink underside shows along the shell edge
        if (sp.redRim) {""")
open(p, 'w', encoding='utf8').write(s)
print('ok')
