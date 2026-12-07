# r196b: each candidate links to the species' detail (fit with my tank, add to tank)
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""${L('네이처링에서 실제 사진 보기 ↗', 'Real photos on Naturing ↗', 'ネイチャリングで実物写真を見る ↗')}</a></div>""", """${L('네이처링에서 실제 사진 보기 ↗', 'Real photos on Naturing ↗', 'ネイチャリングで実物写真を見る ↗')}</a><button type="button" class="find-chip" data-find-try="${id}">${L('내 수조에 넣으면? ›', 'In my tank? ›', '自分の水槽に入れると？ ›')}</button></div>""")
rep("""          if (e.target.closest('[data-find-clear-photo]'))""", """          const tb = e.target.closest('[data-find-try]');
          if (tb) { window.sjTrack?.('find_try', { id: tb.dataset.findTry }); m.classList.remove('open'); openDetailModal('fish', tb.dataset.findTry); return; }
          if (e.target.closest('[data-find-clear-photo]'))""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
