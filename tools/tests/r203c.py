R='/home/user/aquaplanner/'
for f,a,b in [('devlog.html','(금강에는 살지 않음)','(금강에는 살지 않음)<br>📄 종별 안내 페이지 12종을 현재 시뮬레이터 계산으로 다시 만듦 — 어항 크기별 권장 마릿수가 앱과 같아짐(이전보다 보수적)'),
 ('en/devlog.html','(it does not live in the Geum)','(it does not live in the Geum)<br>📄 The 12 species pages were rebuilt from the current simulator — the suggested numbers per tank size now match the app (more conservative than before)'),
 ('ja/devlog.html','（錦江にはいません）','（錦江にはいません）<br>📄 種類別ページ12種を現在のシミュレーターの計算で作り直し — 水槽サイズ別のおすすめ匹数がアプリと同じに（以前より控えめ）')]:
    s=open(R+f,encoding='utf8').read(); assert s.count(a)==1,f; open(R+f,'w',encoding='utf8').write(s.replace(a,b))
