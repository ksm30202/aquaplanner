p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
rep("이 기기 안에서 체형과 무늬를 자동으로 읽어", "이 기기 안에서 체형·무늬·몸 색을 자동으로 읽어")
rep("its body shape and pattern are read on this device", "its body shape, pattern and colour are read on this device")
rep("findState.more = undefined; delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } renderFind(); });",
    "findState.more = undefined; delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); });")
open(p, 'w', encoding='utf-8').write(s); print('ok')
