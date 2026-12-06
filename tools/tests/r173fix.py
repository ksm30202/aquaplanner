# r173 review fixes: fin edge only on the free edge, shorter spines/crest, smaller lips, a few trait tweaks
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)
rep("const finEdge = (c, wd) => { ctx.save(); ctx.clip(); ctx.strokeStyle = c; ctx.lineWidth = wd * 2; ctx.stroke(); ctx.restore(); };",
    "const finEdge = (c, wd, keep) => { ctx.save(); ctx.clip(); if (keep) { const p = new Path2D(); keep(p); ctx.clip(p); } ctx.strokeStyle = c; ctx.lineWidth = wd * 2; ctx.stroke(); ctx.restore(); };")
rep("if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.13);", "if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.13, (p) => p.rect(-TL * 3, -H * 2, TL * 2.45, H * 4));   // only the trailing edge")
rep("if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.085);",
    "if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.085, (p) => { const m = D * 0.2; p.moveTo(0.4 * L, -D * 0.47 - m); p.lineTo(pX - 0.4 * L, -pd * 0.55 - m); p.lineTo(pX - 0.4 * L, -D * 4); p.lineTo(0.4 * L, -D * 4); p.closePath(); });   // not along the base")
rep("const x0 = ds - 0.02 * L - k * 0.045 * L, up = 0.72 + Math.min(k, 3) * 0.1;", "const x0 = ds - 0.035 * L - k * 0.045 * L, up = [0.34, 0.52, 0.66, 0.76, 0.84, 0.88, 0.9][k];")
rep("ctx.strokeStyle = shade(finOf('dorsal'), -0.45, 0.85); ctx.lineWidth = Math.max(0.6, lw * 0.9); ctx.lineCap = 'round';", "ctx.strokeStyle = shade(finOf('dorsal'), -0.4, 0.7); ctx.lineWidth = Math.max(0.5, lw * 0.8); ctx.lineCap = 'round';")
rep("const x0 = ds - 0.015 * L - k * 0.04 * L, len = 1.75 - k * 0.2;", "const x0 = ds - 0.02 * L - k * 0.04 * L, len = 1.12 - k * 0.1;")
rep("ctx.moveTo(x0, -D * 0.47); ctx.lineTo(x0 - 0.02 * L, -D * 0.47); ctx.lineTo(x0 - 0.05 * L, -D * 0.5 + (top + D * 0.5) * len); ctx.closePath();", "ctx.moveTo(x0, -D * 0.47); ctx.lineTo(x0 - 0.035 * L, -D * 0.47); ctx.lineTo(x0 - 0.06 * L, -D * 0.5 + (top + D * 0.5) * len); ctx.closePath();")
rep("0.034 * L, Math.max(0.6, D * 0.062), -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });", "0.026 * L, Math.max(0.6, D * 0.045), -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });")
rep("[[-0.012, -0.045], [-0.022, 0.085]]", "[[-0.012, -0.03], [-0.02, 0.07]]")
rep("ctx.ellipse(0.25 * L, -D * 0.1, 0.04 * L, D * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = tr.gillSpot;", "ctx.ellipse(0.2 * L, -D * 0.02, 0.04 * L, D * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = tr.gillSpot;")
rep("ctx.ellipse(0.25 * L, -D * 0.1, 0.024 * L, D * 0.065, 0, 0, Math.PI * 2); ctx.fillStyle = '#0b1220';", "ctx.ellipse(0.2 * L, -D * 0.02, 0.024 * L, D * 0.065, 0, 0, Math.PI * 2); ctx.fillStyle = '#0b1220';")
rep("tr_red_zebra:          { eye: 'stern', iris: '#fef3c7', eggSpots: true, lips: true,", "tr_red_zebra:          { eye: 'stern', iris: '#fef3c7', eggSpots: true, dorsalEdge: '#fed7aa',")
rep("fins: { dorsal: '#1e293b', tail: '#1e293b', anal: '#1e293b' }, prof: { depth: 0.4, fore: 0.44, tailLen: 0.2 }", "fins: { dorsal: '#1e40af', tail: '#1e40af', anal: '#1e3a8a' }, prof: { depth: 0.4, fore: 0.44, tailLen: 0.2 }")
rep("tr_apisto_cacatuoides: { crest: 4, lips: true,", "tr_apisto_cacatuoides: { crest: 4,")
rep("tr_silver_arowana:     { eye: 'stern', iris: '#fde68a', eyeScale: 1.3 },", "tr_silver_arowana:     { iris: '#fde68a', eyeScale: 1.3 },")
rep("kr_mandarin:           { eye: 'fierce', iris: '#f87171',", "kr_mandarin:           { eye: 'fierce', iris: '#fde68a',")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
