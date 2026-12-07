# r184: fins move — dorsal / anal fins sway and fold down at speed, pectorals row while hovering and tuck in while cruising, pelvic fins flutter, gill covers breathe
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
assert 'finIdle' not in s
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
# sprites: hovering and cruising are different pictures
rep("${NATURAL ? '|nv' : ''}${rim ? '|real' : ''}`;\n        let c = _swimCache.get(key);", "${NATURAL ? '|nv' : ''}${rim ? '|real' : ''}${!rim && SWIM.idle > 0.5 ? '|h' : ''}`;\n        let c = _swimCache.get(key);")
rep("while (_swimCache.size > 420)", "while (_swimCache.size > 640)")
rep("        SWIM.idle = Math.max(0, 1 - (ent._sn || 0) * 2);\n        const spr = swimSprite(", "        SWIM.idle = Math.max(0, 1 - (ent._sn || 0) * 2) > 0.5 ? 1 : 0;   // two looks: hovering (fins up, pectorals rowing) and cruising (fins laid back)\n        const spr = swimSprite(")
# dorsal
rep("""        const rip = Math.sin(phase - 0.9) * 0.05;
        ctx.save(); ctx.transform(1, 0, rip * 0.6, 1, 0, 0);""",
"""        const rip = Math.sin(phase - 0.9) * 0.05;
        // while swimming: the fins sway behind the tail beat, stand up while the fish hovers and lie back when it speeds up
        // (a still picture — guide, thumbnails — keeps them fully raised)
        const finIdle = SWIM.warp ? (SWIM.idle ? 1 : 0) : 1;
        const finSh = SWIM.warp ? Math.sin(phase - 0.9) * (0.08 + 0.07 * finIdle) : rip * 0.6;
        const finUp = SWIM.warp ? 0.8 + 0.2 * finIdle + 0.035 * Math.sin(phase * 2 + 0.5) : 1;
        ctx.save(); ctx.transform(1, 0, finSh, finUp, finSh * D * 0.47, -(1 - finUp) * D * 0.47);""")
rep("        ctx.save(); ctx.transform(1, 0, -rip * 0.6, 1, 0, 0);\n        ctx.beginPath();\n        if (prof.analLong) {",
    "        { const aSh = SWIM.warp ? -Math.sin(phase - 1.4) * (0.08 + 0.07 * finIdle) : -rip * 0.6, aUp = SWIM.warp ? 0.82 + 0.18 * finIdle + 0.035 * Math.sin(phase * 2 + 1.6) : 1;\n          ctx.save(); ctx.transform(1, 0, aSh, aUp, -aSh * D * 0.47 * b, (1 - aUp) * D * 0.47 * b); }\n        ctx.beginPath();\n        if (prof.analLong) {")
# pelvic
rep("""        ctx.beginPath();
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();
        fillFin(0.7, finOf('pelvic'));""",
"""        ctx.save();
        if (SWIM.warp) { ctx.translate(0.11 * L, D * 0.45 * b); ctx.rotate((1 - finIdle) * 0.28 + Math.sin(phase * 2 + 1.2) * (0.08 + 0.14 * finIdle)); ctx.translate(-0.11 * L, -D * 0.45 * b); }   // pelvic fins flutter; folded back at speed
        ctx.beginPath();
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();
        fillFin(0.7, finOf('pelvic'));
        ctx.restore();""")
# gill cover + pectoral
rep("""        ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.34 * b);
        ctx.stroke();
        if (detail) {
          ctx.save();
          ctx.translate(0.22 * L, D * 0.12);
          ctx.rotate(0.5 + Math.sin(phase * 2) * (0.2 + 0.25 * (SWIM.idle || 0)));   // pectorals scull faster-looking while hovering""",
"""        ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.34 * b);
        ctx.stroke();
        if (SWIM.warp) {   // breathing: the gill cover lifts and a dark slit opens behind it
          const g = (0.5 + 0.5 * Math.sin(phase * 2 + 0.6)) * 0.02 * L;
          if (g > 0.002 * L) {
            ctx.beginPath(); ctx.moveTo(0.28 * L, -D * 0.3); ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.32 * b); ctx.quadraticCurveTo(0.2 * L - g, 0, 0.28 * L, -D * 0.3); ctx.closePath();
            ctx.fillStyle = 'rgba(90, 20, 24, 0.5)'; ctx.fill();
          }
        }
        if (detail) {
          ctx.save();
          ctx.translate(0.22 * L, D * 0.12);
          if (SWIM.warp) { ctx.rotate(0.3 + 0.32 * finIdle + Math.sin(phase * 2) * (0.1 + 0.42 * finIdle)); ctx.scale(1 - 0.22 * finIdle * (0.5 + 0.5 * Math.cos(phase * 2)), 1); }   // hovering: wide rowing strokes that fan toward the viewer; cruising: held close, small beats
          else ctx.rotate(0.5 + Math.sin(phase * 2) * 0.2);""")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
