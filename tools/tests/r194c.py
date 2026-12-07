# r194c: markings for the new fishes — clown pleco bands, three-spot gourami spots, chocolate gourami pale bars
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""        if (!oto && body !== '#facc15') {
          for (let i = 0; i < 40; i++) {""", """        if (sp.id === 'tr_clown_pleco') {   // orange bands, a little wavy, on a dark body
          ctx.strokeStyle = 'rgba(245, 170, 70, 0.9)'; ctx.lineWidth = L * 0.022; ctx.lineCap = 'round';
          for (let i = 0; i < 9; i++) { const x = 0.4 * L - i * 0.1 * L, k = (rnd() - 0.5) * 0.04 * L;
            ctx.beginPath(); ctx.moveTo(x, hump); ctx.quadraticCurveTo(x - 0.035 * L + k, (hump + belly) / 2, x - 0.01 * L, belly); ctx.stroke(); }
        } else if (!oto && body !== '#facc15') {
          for (let i = 0; i < 40; i++) {""")
rep("""          case 'bands':
            bars([0.36,""", """          case 'threespot':   // a dark spot at mid-body and one at the tail base (the eye is the "third")
            [[0.02 * L, D * 0.14], [pX + 0.05 * L, D * 0.11]].forEach(([x, r]) => { ctx.beginPath(); ctx.arc(x, 0, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill(); });
            break;
          case 'choco':   // a few thin pale bars on chocolate brown
            bars([0.2, 0.02, -0.16, -0.32], 0.035, 'rgba(250, 235, 200, 0.8)');
            break;
          case 'bands':
            bars([0.36,""")
rep("tr_clown_pleco: 'bands', tr_discus_blue: '',", "tr_clown_pleco: '', tr_discus_blue: '', tr_blue_gourami: 'threespot', tr_chocolate_gourami: 'choco',")
rep("color: '#e0a94a', finColor: '#e9bd6a' },", "color: '#3b2a1a', finColor: '#c98a3c' },")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
