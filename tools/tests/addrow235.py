add = {
 'devlog.html': ("30cm부터 큰 수조까지 크기에 맞춰 들어가요", "🐞 추천 세팅에서 입문·초보·중수·고수 중 하나를 고른 뒤 토종어항·비오톱·거북이항 탭으로 옮기면 목록이 비어 보이던 문제 — 난이도 선택은 난이도 버튼이 있는 물고기·수초항 탭에만 적용되고, 돌아오면 고른 난이도가 그대로 남아요"),
 'en/devlog.html': ("it fits tanks from 30cm up", "🐞 In Setups, picking First/Beginner/Intermediate/Advanced and then moving to the Native, Biotope or Turtle tab showed an empty list — the level now applies only on the Fish & plants tab where its buttons are, and stays picked when you come back"),
 'ja/devlog.html': ("30cmから大きな水槽まで合わせて入ります", "🐞 おすすめで入門・初心者・中級・上級を選んだ後に在来魚・ビオトープ・カメ水槽タブへ移ると一覧が空になっていた問題 — 難易度はボタンがある魚・水草水槽タブだけに効き、戻ると選んだ難易度がそのまま残ります"),
}
for f,(last,row) in add.items():
    d=open(f).read(); assert d.count(last)==1, (f, d.count(last))
    d=d.replace(last, last+'<br>'+row); open(f,'w').write(d)
print('ok')
