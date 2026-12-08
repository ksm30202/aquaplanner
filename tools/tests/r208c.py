p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)

# colours
rep("""kr_rainbow_gudgeon: ['#8c8062', '#a39c80'], kr_amur_minnow: ['#b09a6a', '#cdbf98'], kr_korean_chub: ['#a9ad90', '#e6c64a']
      };""", """kr_rainbow_gudgeon: ['#8c8062', '#a39c80'], kr_amur_minnow: ['#b09a6a', '#cdbf98'], kr_korean_chub: ['#a9ad90', '#e6c64a'],
        wn_jp_tanago: ['#c9ccd0', '#e9d8d2'], wn_jp_medaka_youkihi: ['#f0892b', '#f6c79a'], wn_eu_minnow: ['#bfae66', '#ddd6b8'], tr_angelfish: ['#dfe4ea', '#aab3bf'],
        tr_harlequin: ['#e0a184', '#e2674a'], tr_rosy_barb: ['#e0564f', '#e8776f'], tr_neon_rainbow: ['#4fa8f0', '#f1b3ae'], tr_sparkling_gourami: ['#b89a78', '#a9c9c4'],
        tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo: ['#d9d2b4', '#d8d2bc'], tr_odessa_barb: ['#6a6f68', '#c9c94a']
      };""")

# puffers: no pelvic fins, small dorsal far back; guppies: dorsal further back
rep("puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.25, anal: 0.25, bigEye: true },", "puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.22, anal: 0.2, bigEye: true, noPelvic: true, dorsalDx: -0.22, dorsalW: 0.6 },")
rep("guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.42, anal: 0.25 },", "guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.42, anal: 0.25, dorsalDx: -0.12 },")
rep("""        ctx.beginPath();
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();
        fillFin(0.7, finOf('pelvic'));""", """        if (!prof.noPelvic) {
        ctx.beginPath();
        ctx.moveTo(0.18 * L, D * 0.44 * b);
        ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
        ctx.lineTo(0.03 * L, D * 0.46 * b);
        ctx.closePath();
        fillFin(0.7, finOf('pelvic')); }""")

# patterns
rep("""          case 'harlequin':
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.beginPath();
            ctx.moveTo(0.14 * L, -D * 0.05);
            ctx.lineTo(pX, -pd * 0.5);
            ctx.lineTo(pX, pd * 0.5);
            ctx.lineTo(0.06 * L, D * 0.32);
            ctx.closePath();
            ctx.fill();
            break;""", """          case 'harlequin':   // the black wedge: upright front edge under the dorsal fin, tapering to a point at the tail base
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.beginPath();
            ctx.moveTo(0.0, -D * 0.24);
            ctx.quadraticCurveTo(-0.25 * L, -D * 0.12, pX + 0.01 * L, -D * 0.01);
            ctx.lineTo(pX + 0.01 * L, D * 0.03);
            ctx.quadraticCurveTo(-0.22 * L, D * 0.2, -0.02 * L, D * 0.2);
            ctx.closePath();
            ctx.fill();
            break;
          case 'onespot':   // a single black spot on the rear of the side
            blob(pX + 0.2 * L, D * 0.02, L * 0.035, L * 0.035, 0, 'rgba(10, 10, 15, 0.88)');
            break;
          case 'sparkle':   // sparkling gourami: a broken dark line and turquoise spangles
            for (let i = 0; i < 9; i++) blob(0.3 * L - i * 0.085 * L, D * 0.02, L * 0.028, D * 0.06, 0, 'rgba(90, 46, 36, 0.8)');
            dots(26, 'rgba(79, 208, 216, 0.9)', 0.006, 0.012, -0.4, 0.4);
            break;
          case 'yoyo': {   // dark Y and O shapes side by side
            ctx.strokeStyle = 'rgba(60, 58, 54, 0.88)'; ctx.lineWidth = Math.max(0.8, L * 0.026); ctx.lineCap = 'round';
            for (let i = 0; i < 6; i++) { const x = 0.3 * L - i * 0.145 * L; ctx.beginPath();
              if (i % 2) ctx.ellipse(x, -D * 0.04, L * 0.035, D * 0.26, 0, 0, Math.PI * 2);
              else { ctx.moveTo(x + 0.04 * L, -D * 0.5); ctx.lineTo(x, -D * 0.1); ctx.lineTo(x - 0.04 * L, -D * 0.5); ctx.moveTo(x, -D * 0.1); ctx.lineTo(x, D * 0.3); }
              ctx.stroke(); }
            break; }
          case 'chain':   // dwarf chain loach: dark back and mid-side line joined by short links, pale windows between; plain belly
            rect(nx, pX, -D, -D * 0.3, 'rgba(43, 38, 34, 0.9)');
            rect(nx, pX, -D * 0.02, D * 0.1, 'rgba(43, 38, 34, 0.9)');
            for (let i = 0; i < 9; i++) rect(0.36 * L - i * 0.1 * L, 0.36 * L - i * 0.1 * L - 0.03 * L, -D * 0.32, 0, 'rgba(43, 38, 34, 0.9)');
            break;
          case 'pygmy':   // pygmy cory: a bold black line from snout to tail, a thin one lower down
            rect(nx, pX, -D * 0.06, D * 0.04, 'rgba(10, 10, 15, 0.88)');
            rect(0.1 * L, pX + 0.1 * L, D * 0.24, D * 0.27, 'rgba(10, 10, 15, 0.6)');
            break;""")
rep("""          case 'odessa':
            rect(0.32 * L, pX + 0.05 * L, -D * 0.12, D * 0.16, 'rgba(220, 38, 38, 0.85)');
            ctx.fillStyle = 'rgba(10, 10, 15, 0.85)';
            ctx.beginPath(); ctx.arc(pX + 0.12 * L, 0, 0.05 * L, 0, Math.PI * 2); ctx.fill();
            break;""", """          case 'odessa':   // a red band tapering at both ends, dark spots behind the gill cover and at the tail base
            blob(-0.04 * L, D * 0.02, 0.38 * L, D * 0.14, 0, 'rgba(217, 58, 43, 0.9)');
            blob(0.2 * L, -D * 0.06, 0.022 * L, D * 0.09, 0, 'rgba(10, 10, 15, 0.8)');
            blob(pX + 0.09 * L, 0, 0.03 * L, 0.03 * L, 0, 'rgba(10, 10, 15, 0.85)');
            break;""")

# traits
rep("""        kr_sarcocheilichthys: { shoulderBar: true }, kr_rainbow_gudgeon: { shoulderBar: true }
      };""", """        kr_sarcocheilichthys: { shoulderBar: true }, kr_rainbow_gudgeon: { shoulderBar: true },
        wn_jp_tanago: { dorsalEdge: '#e03a2e', analEdge: '#e03a2e', prof: { depth: 0.34 } },
        wn_jp_medaka_youkihi: { prof: { dorsalBack: true, dorsal: 0.3 } },
        wn_eu_minnow: { pat: 'vbars:10:-0.13:0.13:0.045' },
        tr_odessa_barb: { dorsalSpot: null, finDots: true, fins: { dorsal: '#c9c94a', anal: '#c9c94a', tail: '#d98a70' } },
        tr_rosy_barb: { pat: 'onespot' },
        tr_neon_rainbow: { pat: '', prof: { twoDorsal: true, depth: 0.38, dorsal: 0.3, anal: 0.3, analLong: true } },
        tr_boesemani: { prof: { twoDorsal: true, dorsal: 0.3, analLong: true, anal: 0.3 } },
        tr_threadfin: { prof: { twoDorsal: true } }, tr_blueeye: { prof: { twoDorsal: true } },
        tr_sparkling_gourami: { pat: 'sparkle', dorsalEdge: '#c8402e', analEdge: '#c8402e', finDots: true },
        tr_hillstream: { pat: 'leopard' },
        tr_yoyo: { pat: 'yoyo', tailBands: 2 },
        tr_dwarf_chain_loach: { pat: 'chain' },
        tr_pygmy_cory: { pat: 'pygmy', clearFins: true, prof: { dorsal: 0.4 } },
        tr_endlers_guppy: { tailEdge: '#ff7a1a', fins: { tail: '#e5e7eb' }, prof: { tail: 'round', tailLen: 0.2, dorsal: 0.3 } }
      };""")

# angelfish: fins need an outline to show as fins
rep("""        ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.restore();""", """        ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();""")
rep("""        ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.restore();""", """        ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
        ctx.closePath();
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();""")
rep("""        ctx.lineTo(0, D * 0.1);
        ctx.closePath();
        ctx.fillStyle = finFill(0.55);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = finFill(0.72);""", """        ctx.lineTo(0, D * 0.1);
        ctx.closePath();
        ctx.fillStyle = finFill(0.7);
        ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke();
        ctx.restore();
        ctx.fillStyle = finFill(0.85);""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
