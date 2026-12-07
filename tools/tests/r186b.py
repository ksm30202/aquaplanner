R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
rep("if (Math.random() < 0.012 * dt) ent.turnRate = (Math.random() - 0.5) * 0.07 * gt.turn;\n            ent.turnRate *= Math.pow(0.985, dt);",
    "if (Math.random() < 0.02 * dt) ent.turnRate = (Math.random() - 0.5) * 0.11 * gt.turn;\n            ent.turnRate *= Math.pow(0.98, dt);")
rep("ent.angle -= Math.sin(2 * ent.angle) * 0.012 * dt;", "ent.angle -= Math.sin(2 * ent.angle) * 0.008 * dt;")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
