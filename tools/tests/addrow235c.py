add = {
 'devlog.html': ("직접 누르면 펼쳐져요", "📚 물고기 정보 페이지마다 '참고 자료' 추가 — FishBase의 자연 서식지 수온·pH 기록을 링크와 함께 보여 주고, 우리 기준과 겹치는지 대조했어요. 소개 페이지에 '출처와 기준'(FishBase·국립생물자원관·네이처링·시뮬레이터 자체 추정)을 정리했어요"),
 'en/devlog.html': ("now open when you press it", "📚 Each fish page now has a References section — FishBase wild-habitat temperature and pH records with links, checked against our ranges. The About page lists our sources and standards (FishBase, NIBR, Naturing, the simulator's own estimates)"),
 'ja/devlog.html': ("押すと開きます", "📚 各魚ページに「参考資料」を追加 — FishBaseの自然生息地の水温・pH記録をリンク付きで示し、当サイトの基準と重なるか照合しました。紹介ページに「出典と基準」（FishBase・韓国国立生物資源館・Naturing・シミュレーター独自の推定）をまとめました"),
}
for f,(last,row) in add.items():
    d=open(f).read(); assert d.count(last)==1, (f, d.count(last))
    d=d.replace(last, last+'<br>'+row); open(f,'w').write(d)
print('ok')
