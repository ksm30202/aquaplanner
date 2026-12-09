add = {
 'devlog.html': ('💬 안내 메시지는 카드 위에 떠서 가려지지 않고, 카드가 떠 있어도 페이지 맨 아래까지 볼 수 있어요', "↩️ 백업을 불러온 직후 '자동 저장 중' 첫 안내가 '되돌리기' 버튼이 있는 안내를 덮어쓰던 문제 — 버튼이 있는 안내가 떠 있으면 다음 차례에 알려요"),
 'en/devlog.html': ('💬 Messages show above the card, and the end of the page can still be reached while it is open', "↩️ The one-time 'auto-saving' notice could replace a message with an Undo button (e.g. right after opening a backup) — it now waits its turn"),
 'ja/devlog.html': ('💬 お知らせはカードの上に出て隠れず、カード表示中もページの最後まで見られます', "↩️ バックアップを開いた直後などに、一度だけの「自動保存中」のお知らせが「元に戻す」ボタン付きのお知らせを上書きしていた問題 — ボタン付きのお知らせが出ている間は次の機会に知らせます"),
}
for f,(last,row) in add.items():
    d=open(f).read(); assert d.count(last)==1, f
    d=d.replace(last, last+'<br>'+row); open(f,'w').write(d)
print('ok')
