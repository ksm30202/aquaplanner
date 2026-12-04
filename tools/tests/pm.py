p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
# --- body: hump (ryukin) ---
rep("""          ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0), -D * 0.3, peakX + 0.26 * L, -D * 0.5, peakX, -D * 0.5);
          ctx.bezierCurveTo(peakX - 0.26 * L, -D * 0.5, pX + 0.14 * L, -pd * 0.6, pX, -pd / 2);""","""          const hp = prof.hump ? 0.62 : 0.5;   // ryukin: the back rises steeply behind the head
          ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0), -D * (prof.hump ? 0.5 : 0.3), peakX + 0.26 * L, -D * hp, peakX, -D * hp);
          ctx.bezierCurveTo(peakX - 0.26 * L, -D * hp, pX + 0.14 * L, -pd * 0.6, pX, -pd / 2);""")
# --- fins set far back (arowana) / dorsal set back (medaka) ---
rep("""        if (prof.dorsalLong) {
          ctx.moveTo(0.18 * L, -D * 0.47);
          ctx.bezierCurveTo(0.06 * L, -D * (0.5 + prof.dorsal), -0.3 * L,""","""        if (prof.dorsalLong) {
          const ds = prof.finsBack ? -0.14 * L : 0.18 * L;   // arowana: dorsal and anal start far back, near the tail
          ctx.moveTo(ds, -D * (prof.finsBack ? 0.42 : 0.47));
          ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L),""")
rep("""        } else if (prof.dorsal > 0) {
          ctx.moveTo(0.14 * L, -D * 0.48);
          ctx.quadraticCurveTo(0.02 * L, -D * (0.5 + prof.dorsal * 1.05), -0.11 * L, -D * (0.5 + prof.dorsal));
          ctx.lineTo(-0.16 * L, -D * 0.44);
        }""","""        } else if (prof.dorsal > 0) {
          const dx = prof.dorsalBack ? -0.24 * L : 0;   // medaka: a small dorsal fin far back on a flat back
          ctx.moveTo(0.14 * L + dx, -D * 0.48);
          ctx.quadraticCurveTo(0.02 * L + dx, -D * (0.5 + prof.dorsal * 1.05), -0.11 * L + dx, -D * (0.5 + prof.dorsal));
          ctx.lineTo(-0.16 * L + dx, -D * 0.44);
        }""")
rep("""        if (prof.analLong) {
          ctx.moveTo(0.14 * L, D * 0.47 * b);
          ctx.bezierCurveTo(0.0, D * (0.5 + prof.anal), -0.3 * L,""","""        if (prof.analLong) {
          const as = prof.finsBack ? -0.1 * L : 0.14 * L;
          ctx.moveTo(as, D * 0.47 * b);
          ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L),""")
# --- threadfin filaments ---
rep("""        if (prof.feelers) {
          ctx.strokeStyle = finStyle(0.85);""","""        if (sp.threads && sp._sex !== 'f') {   // threadfin rainbow: thread-like rays trailing from dorsal and anal fins
          ctx.strokeStyle = finStyle(0.9); ctx.lineWidth = Math.max(0.6, lw * 0.8);
          [[-0.1, -1], [-0.16, -1], [-0.12, 1], [-0.2, 1]].forEach(([x0, dir], i) => { ctx.beginPath(); ctx.moveTo(x0 * L, dir * D * (0.5 + (dir < 0 ? prof.dorsal : prof.anal) * 0.8)); ctx.quadraticCurveTo((x0 - 0.2) * L, dir * D * (0.9 + 0.15 * i), (x0 - 0.42) * L, dir * D * (0.75 + Math.sin(phase + i) * 0.08)); ctx.stroke(); });
        }
        if (prof.feelers) {
          ctx.strokeStyle = finStyle(0.85);""")
# --- glass catfish: see-through body, spine & organ sac ---
rep("""        // ---- body ----
        bodyPath();
        const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);""","""        // ---- body ----
        const ga0 = ctx.globalAlpha;
        if (sp.glass) ctx.globalAlpha = ga0 * 0.38;   // glass catfish: a see-through body
        bodyPath();
        const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);""")
rep("""        // ---- head details ----
        if (prof.wen) {""","""        if (sp.glass) {
          ctx.globalAlpha = ga0;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'; ctx.lineWidth = Math.max(0.6, lw);
          ctx.beginPath(); ctx.moveTo(0.22 * L, -D * 0.02); ctx.lineTo(pX + 0.02 * L, 0); ctx.stroke();   // spine
          ctx.lineWidth = Math.max(0.4, lw * 0.55);
          for (let k = 0; k < 14; k++) { const x = 0.16 * L - k * 0.045 * L; ctx.beginPath(); ctx.moveTo(x, -D * 0.02); ctx.lineTo(x - 0.03 * L, -D * 0.26); ctx.moveTo(x, 0); ctx.lineTo(x - 0.03 * L, D * 0.24); ctx.stroke(); }
          ctx.fillStyle = 'rgba(226, 232, 240, 0.95)'; ctx.beginPath(); ctx.ellipse(0.27 * L, D * 0.08, 0.08 * L, D * 0.18, 0, 0, Math.PI * 2); ctx.fill();   // silvery organ sac behind the head
        }
        if (prof.kok) {   // flowerhorn: the big nuchal hump on the forehead
          ctx.fillStyle = shade(body, 0.1); ctx.beginPath(); ctx.ellipse(0.3 * L, -D * 0.48, 0.15 * L, D * 0.28, -0.25, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = shade(body, -0.4, 0.5); ctx.lineWidth = lw; ctx.stroke();
        }
        // ---- head details ----
        if (prof.wen) {""")
# --- mouth: superior (arowana, medaka) ---
rep("""        ctx.beginPath();
        ctx.moveTo(nx, noseY + D * 0.02);
        ctx.lineTo(nx - L * (prof.bigMouth ? 0.12 : 0.05), noseY + D * (prof.bigMouth ? 0.1 : 0.05));
        ctx.stroke();""","""        ctx.beginPath();
        if (prof.upMouth) { ctx.moveTo(nx, noseY - D * 0.02); ctx.lineTo(nx - L * (prof.bigMouth ? 0.16 : 0.06), noseY - D * (prof.bigMouth ? 0.2 : 0.1)); }   // mouth opening upward
        else { ctx.moveTo(nx, noseY + D * 0.02); ctx.lineTo(nx - L * (prof.bigMouth ? 0.12 : 0.05), noseY + D * (prof.bigMouth ? 0.1 : 0.05)); }
        ctx.stroke();""")
# --- barbels: chin barbels pointing forward and up (arowana) ---
rep("""        if (prof.barbels) {
          const long = prof.barbels === 'long';""","""        if (prof.barbels === 'chin') {   // arowana: a pair of barbels at the tip of the lower jaw, pointing forward and up
          ctx.strokeStyle = shade(body, -0.1, 0.9); ctx.lineWidth = Math.max(0.6, lw * 0.9);
          [0, 0.03].forEach(dy => { ctx.beginPath(); ctx.moveTo(nx - L * 0.01, noseY + D * (0.04 + dy)); ctx.quadraticCurveTo(nx + L * 0.07, noseY - D * 0.02, nx + L * 0.1, noseY - D * (0.28 + dy * 2)); ctx.stroke(); });
        } else if (prof.barbels) {
          const long = prof.barbels === 'long';""")
rep("""        arowana:    { depth: 0.24, belly: 0.95, tail: 'round', tailLen: 0.17, dorsal: 0.42, anal: 0.55, dorsalLong: true, analLong: true, bigMouth: true, barbels: true, flatBelly: true }""","""        arowana:    { depth: 0.26, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.32, anal: 0.42, dorsalLong: true, analLong: true, finsBack: true, bigMouth: true, upMouth: true, barbels: 'chin' }""")
# --- eye rings ---
rep("""const ring = sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : mixColor(body, '#e7e5e4', 0.6);""","""const ring = sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : (sp.id === 'tr_blueeye' ? '#38bdf8' : mixColor(body, '#e7e5e4', 0.6));""")
open(p,'w').write(s)
print('ok')
