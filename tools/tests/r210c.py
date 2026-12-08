p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()
a = "          case 'dashline':   // a row of short dark dashes along the lateral line\n"
b = """          case 'blotchy': {   // oily gudgeon (adult): the side stripe breaks up into uneven black blotches, smaller flecks on the back
            rect(0.3 * L, pX, -D * 0.05, D * 0.05, shade(body, -0.4, 0.3));   // what is left of the juvenile stripe
            for (let i = 0; i < 9; i++) blob(0.27 * L - i * 0.088 * L + (rnd() - 0.5) * 0.04 * L, D * (-0.06 + (rnd() - 0.5) * 0.2), L * (0.018 + rnd() * 0.03), D * (0.07 + rnd() * 0.11), (rnd() - 0.5) * 1.2, 'rgba(24, 22, 20, 0.8)');
            for (let i = 0; i < 16; i++) blob(pX + 0.04 * L + rnd() * L * 0.8, D * (-0.44 + rnd() * 0.32), L * (0.008 + rnd() * 0.014), D * (0.03 + rnd() * 0.05), rnd() * 3, 'rgba(30, 27, 24, 0.6)');
            for (let i = 0; i < 6; i++) blob(pX + 0.06 * L + rnd() * L * 0.7, D * (0.08 + rnd() * 0.16), L * (0.007 + rnd() * 0.01), D * (0.025 + rnd() * 0.035), rnd() * 3, 'rgba(30, 27, 24, 0.45)');
            break; }
"""
assert s.count(a) == 1
s = s.replace(a, b + a)
a2 = "kr_sarcocheilichthys: 'darkstripe', "
assert s.count(a2) == 1
s = s.replace(a2, "kr_sarcocheilichthys: 'blotchy', ")
open(p, 'w', encoding='utf8').write(s)
print('ok')
