SEC = {
 'ko': ('<h2>만든 사람</h2>', '''<h2 id="sources">자료 출처와 기준</h2>
<ul>
<li><b>수온·pH·크기</b> — 수조에서 기르는 기준의 범위예요. 물고기는 <a href="https://www.fishbase.se" target="_blank" rel="noopener noreferrer">FishBase</a>의 자연 서식지 기록과 겹치는지 대조했고, 생물 페이지마다 해당 FishBase 항목을 연결해 두었어요. 야생 기록과 사육 범위가 다를 때는 사육 범위를 적었어요.</li>
<li><b>한국 토종 민물고기</b> — 생김새·몸 색·자연에서 자라는 크기는 <a href="https://www.nibr.go.kr" target="_blank" rel="noopener noreferrer">국립생물자원관</a> 자료를 참고해, 사실만 우리 말로 다시 썼어요.</li>
<li><b>관찰 사진</b> — '🎣 채집한 물고기 찾기' 결과의 사진 링크는 <a href="https://www.naturing.net" target="_blank" rel="noopener noreferrer">네이처링</a>의 관찰 기록으로 연결될 뿐, 사진을 가져오거나 저장하지 않아요.</li>
<li><b>수용량·합사·물잡이·이끼</b> — 위 사육 범위와 몸 크기, 여과 능력을 바탕으로 수조다 시뮬레이터가 계산한 추정치예요.</li>
<li><b>그림</b> — 생물·수초·장비 그림은 모두 직접 그린 일러스트예요.</li>
</ul>
<p>틀린 정보를 발견하면 <a href="#contact">문의</a>로 알려 주세요. 확인해서 고칠게요.</p>
'''),
 'en': ('<h2>Made by</h2>', '''<h2 id="sources">Sources and how the figures are set</h2>
<ul>
<li><b>Temperature, pH and size</b> — ranges for keeping each animal in a tank. For fish we checked that they overlap the wild records in <a href="https://www.fishbase.se" target="_blank" rel="noopener noreferrer">FishBase</a>, and each species page links to its FishBase entry. Where wild records and keeping ranges differ, we give the keeping range.</li>
<li><b>Korean native freshwater fish</b> — looks, colours and size in the wild follow material from the <a href="https://www.nibr.go.kr" target="_blank" rel="noopener noreferrer">National Institute of Biological Resources</a> (Korea), with the facts rewritten in our own words.</li>
<li><b>Observation photos</b> — photo links in '🎣 Which fish did I catch?' only point to observation records on <a href="https://www.naturing.net" target="_blank" rel="noopener noreferrer">Naturing</a>; no photos are copied or stored.</li>
<li><b>Stocking, compatibility, cycling and algae</b> — estimates the Sujoda simulator works out from the ranges above, body sizes and filter capacity.</li>
<li><b>Pictures</b> — every animal, plant and equipment picture is our own illustration.</li>
</ul>
<p>If you spot something wrong, please tell us through <a href="#contact">Contact</a> and we will check and fix it.</p>
'''),
 'ja': ('<h2>制作者</h2>', '''<h2 id="sources">出典と数値の基準</h2>
<ul>
<li><b>水温・pH・大きさ</b> — 水槽で飼う場合の目安です。魚は<a href="https://www.fishbase.se" target="_blank" rel="noopener noreferrer">FishBase</a>の自然の生息地の記録と重なるかを照合し、各生体ページに該当するFishBaseの項目をつないでいます。野生の記録と飼育の目安が違う場合は、飼育の目安を記しています。</li>
<li><b>韓国の在来淡水魚</b> — 姿・体色・自然での大きさは<a href="https://www.nibr.go.kr" target="_blank" rel="noopener noreferrer">韓国国立生物資源館</a>の資料を参考に、事実だけを自分たちの言葉で書き直しています。</li>
<li><b>観察写真</b> — 「🎣 採集した魚をさがす」の結果の写真リンクは<a href="https://www.naturing.net" target="_blank" rel="noopener noreferrer">Naturing</a>の観察記録につなぐだけで、写真を取り込んだり保存したりはしません。</li>
<li><b>収容量・混泳・立ち上げ・コケ</b> — 上の飼育の目安と体の大きさ、ろ過能力をもとにスジョダのシミュレーターが計算した推定値です。</li>
<li><b>イラスト</b> — 生体・水草・機材の絵はすべて自分たちで描いたイラストです。</li>
</ul>
<p>誤りを見つけたら<a href="#contact">お問い合わせ</a>からお知らせください。確認して直します。</p>
'''),
}
for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
    anchor, sec = SEC[lang]; p = pre + 'about.html'; s = open(p).read()
    if 'id="sources"' not in s:
        assert s.count(anchor) == 1, p; s = s.replace(anchor, sec + anchor); open(p, 'w').write(s)
LEAD = {'ko': ('그림은 시뮬레이터 속 일러스트입니다.</p>', '그림은 시뮬레이터 속 일러스트입니다. <a href="about.html#sources">자료 출처와 기준 →</a></p>'),
        'en': ("Pictures are the simulator's own illustrations.</p>", 'Pictures are the simulator\'s own illustrations. <a href="about.html#sources">Sources and how the figures are set →</a></p>'),
        'ja': ('絵はシミュレーター内のイラストです。</p>', '絵はシミュレーター内のイラストです。<a href="about.html#sources">出典と数値の基準 →</a></p>')}
for lang, pre in (('ko', ''), ('en', 'en/'), ('ja', 'ja/')):
    p = pre + 'guide.html'; s = open(p).read(); a, b = LEAD[lang]
    if 'about.html#sources' not in s:
        assert s.count(a) == 1, (p, s.count(a)); s = s.replace(a, b); open(p, 'w').write(s)
print('about + guide ok')
