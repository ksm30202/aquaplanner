# r188: fin movement for the remaining body plans — angelfish sails and pectoral fin, pleco fans
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
# angelfish: the tall dorsal and anal sails lean and trail with each beat
rep("""        ctx.fillStyle = finFill(0.72);
        ctx.beginPath();
        ctx.moveTo(0.12 * L, -D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, -L * 0.75, -0.4 * L, -L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0.08 * L, D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, L * 0.75, -0.4 * L, L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
        ctx.closePath();
        ctx.fill();
""", """        ctx.fillStyle = finFill(0.72);
        const sailD = Math.sin(phase - 0.9) * 0.07, sailA = Math.sin(phase - 1.5) * 0.07;   // the sails lean a little behind the body's beat
        ctx.save(); ctx.transform(1, 0, sailD, 1, sailD * D * 0.42, 0);
        ctx.beginPath();
        ctx.moveTo(0.12 * L, -D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, -L * 0.75, -0.4 * L, -L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.restore();
        ctx.save(); ctx.transform(1, 0, -sailA, 1, sailA * D * 0.42, 0);
        ctx.beginPath();
        ctx.moveTo(0.08 * L, D * 0.42);
        ctx.quadraticCurveTo(-0.1 * L, L * 0.75, -0.4 * L, L * 0.98);
        ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.restore();
""")
rep("        drawFishEye(ctx, 0.33 * L, -D * 0.12, Math.max(0.9, L * 0.05), '#dc2626');\n      }",
"""        // gill cover and a clear pectoral fin that rows (angelfish steer and hover with it)
        ctx.strokeStyle = shade(body, -0.5, 0.35); ctx.lineWidth = lw;
        ctx.beginPath(); ctx.arc(0.2 * L, -D * 0.02, D * 0.2, -0.9, 0.9); ctx.stroke();
        ctx.save(); ctx.translate(0.2 * L, D * 0.1); ctx.rotate(0.5 + Math.sin(phase * 2) * 0.35); ctx.scale(1, 0.75 + 0.25 * Math.cos(phase * 2));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.1 * L, -0.07 * L, -0.2 * L, -0.01 * L); ctx.quadraticCurveTo(-0.12 * L, 0.06 * L, 0, 0); ctx.closePath();
        ctx.fillStyle = finFill(0.4); ctx.fill(); ctx.strokeStyle = finFill(0.7); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();
        drawFishEye(ctx, 0.33 * L, -D * 0.12, Math.max(0.9, L * 0.05), '#dc2626');
      }""")
# pleco: the belly fans shuffle
rep("""        [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]].forEach(([x0, x1, sz]) => {
          ctx.beginPath();""", """        [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]].forEach(([x0, x1, sz], fi) => {
          ctx.save(); ctx.translate(x0 * L, belly); ctx.rotate(Math.sin(phase + fi * 1.4) * 0.09); ctx.translate(-x0 * L, -belly);
          ctx.beginPath();""")
rep("""          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.stroke();
        });""", """          ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
          ctx.stroke(); ctx.restore();
        });""")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
