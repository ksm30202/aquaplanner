add = {
 'devlog.html': ('📱 폰 ☰ 메뉴 버튼을 한 줄 3칸으로 고르게 정리', ["💻 태블릿 폭에서는 머리 줄에 백업 버튼 대신 아래쪽 링크(📤 백업 저장 · 📥 백업 열기)를 둬서 수조 위치가 밀리지 않아요", "🐟 초보자 물고기 안내 — 표를 '최소 마릿수'에서 '최대 마릿수(45cm / 60cm)'로 바꿨어요. 앱의 다 자란 크기 기준 수용량으로 계산했고, 무리 지어 사는 물고기의 적정 무리 수는 각 물고기 설명에 넣었어요"]),
 'en/devlog.html': ('📱 The phone ☰ menu buttons now sit in even rows of three', ["💻 At tablet width the backup buttons move from the header row to links at the bottom (📤 Backup · 📥 Restore), so the tank no longer shifts down", "🐟 Beginner fish guide — the table now shows the maximum number (45cm / 60cm) instead of a minimum, worked out with the app's grown-size stocking; good group sizes for schooling fish moved into each fish's text"]),
 'ja/devlog.html': ('📱 スマホの☰メニューのボタンを3つずつ均等に並べました', ["💻 タブレット幅ではバックアップボタンをヘッダーから下部のリンク(📤 バックアップ · 📥 復元)に移し、水槽の位置がずれないようにしました", "🐟 初心者向けの魚ガイド — 表を「最小匹数」から「最大匹数(45cm / 60cm)」に変更。アプリの成魚サイズの収容量で計算し、群れで暮らす魚の適切な数は各魚の説明に入れました"]),
}
for f,(last,rows) in add.items():
    d=open(f).read(); assert d.count(last)==1, f
    d=d.replace(last, last+''.join('<br>'+r for r in rows)); open(f,'w').write(d)
print('ok')
