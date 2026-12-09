add = {
 'devlog.html': ("돌아오면 고른 난이도가 그대로 남아요", "🐞 '레이아웃 변경'이나 '생물 추가' 화면에서 🧪 시뮬레이션을 눌러도 먹이·환수 같은 시뮬레이션 항목이 나오지 않던 문제 — 꾸미는 중에는 접혀 있다가, 직접 누르면 펼쳐져요"),
 'en/devlog.html': ("stays picked when you come back", "🐞 On the Change layout and Add livestock screens, pressing 🧪 Simulate did not show the simulation tools (feed, water change…) — they stay folded while you set up and now open when you press it"),
 'ja/devlog.html': ("戻ると選んだ難易度がそのまま残ります", "🐞 「レイアウト変更」「生体追加」画面で🧪シミュレーションを押しても、餌やり・換水などの項目が出なかった問題 — 作業中は畳まれていて、押すと開きます"),
}
for f,(last,row) in add.items():
    d=open(f).read(); assert d.count(last)==1, (f, d.count(last))
    d=d.replace(last, last+'<br>'+row); open(f,'w').write(d)
print('ok')
