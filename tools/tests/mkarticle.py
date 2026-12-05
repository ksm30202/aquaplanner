# builds article-epiphyte.html (ko / en / ja) from the acclimation article's page shell, and registers it in the article lists and the sitemap
import re, sys
R = '/home/user/aquaplanner/'
SLUG, TPL = 'article-epiphyte', 'article-acclimation'
A = {
 'ko': dict(dir='', title='활착 수초 붙이는 법: 아누비아스·자바펀·부세·모스',
  desc='뿌리줄기를 묻지 않고 돌과 유목에 붙이는 방법, 실과 접착제 쓰는 법, 자리 잡는 기간과 관리, 마리모가 활착 대상이 아닌 이유를 정리했습니다.',
  by='작성: Seongmin Kim · 2026년 12월 4일',
  body='''
<p>아누비아스, 자바펀(미크로소리움), 부세파란드라, 볼비티스, 그리고 여러 모스는 바닥에 심는 수초가 아니라 <b>돌이나 유목에 붙어 자라는 활착 수초</b>입니다. 빛이 약해도 자라고 이산화탄소를 넣지 않아도 되기 때문에 첫 어항에 가장 많이 추천되지만, 심는 방법을 잘못 알면 몇 주 만에 녹아 버리기도 합니다.</p>
<h2>뿌리줄기는 묻지 않습니다</h2>
<p>아누비아스와 자바펀에서 잎이 나오는 굵은 줄기를 뿌리줄기(근경)라고 합니다. 이 부분이 바닥재 속에 묻히면 물이 통하지 않아 썩기 쉽고, 썩기 시작하면 잎이 하나씩 떨어집니다. 그래서 활착 수초는 뿌리줄기가 물속에 드러나도록 돌이나 유목 표면에 고정합니다. 가는 뿌리는 바닥재에 닿거나 들어가도 괜찮습니다.</p>
<p>꼭 바닥에 두고 싶다면 뿌리줄기는 바닥재 위에 올려 두고, 가는 뿌리만 살짝 덮거나 작은 돌로 눌러 둡니다.</p>
<h2>붙이는 방법 세 가지</h2>
<table><thead><tr><th>방법</th><th>하는 법</th><th>알아 둘 점</th></tr></thead><tbody>
<tr><td>실로 묶기</td><td>뿌리줄기를 돌이나 가지에 대고 실을 서너 번 감아 묶습니다.</td><td>면실은 몇 주가 지나면 삭아 없어지고, 그사이 뿌리가 붙습니다. 낚싯줄이나 나일론 실은 삭지 않아 오래 남습니다.</td></tr>
<tr><td>순간접착제(젤 타입)</td><td>수초와 돌의 물기를 가볍게 닦고, 뿌리줄기 아래쪽이나 뿌리에 작게 점을 찍어 30초쯤 눌러 줍니다.</td><td>굳으면서 하얗게 변할 수 있습니다. 잎이나 생장점에 묻지 않게 하고, 굳은 뒤에 물에 넣습니다.</td></tr>
<tr><td>틈에 끼우기</td><td>돌 사이나 유목의 갈라진 틈에 뿌리줄기를 가볍게 끼웁니다.</td><td>가장 간단하지만 물고기나 물살에 빠질 수 있어, 자리 잡을 때까지 지켜봅니다.</td></tr>
</tbody></table>
<p>모스는 얇게 펴서 실로 여러 번 감거나, 스테인리스 망 사이에 끼워 돌 위에 올립니다. 두껍게 뭉쳐 붙이면 안쪽에 빛과 물이 닿지 않아 갈색으로 변하므로, 얇게 펴는 것이 중요합니다.</p>
<h2>자리 잡는 데 걸리는 시간</h2>
<p>활착 수초는 느리게 자랍니다. 새 뿌리가 돌이나 유목 표면을 붙잡기까지 보통 몇 주에서 한두 달이 걸리고, 그동안은 실이나 접착제가 대신 잡아 줍니다. 아누비아스는 몇 주에 잎이 한 장 나오는 정도가 보통이니, 눈에 띄게 변하지 않는다고 걱정하지 않아도 됩니다.</p>
<ul>
<li>옮긴 직후 잎이 몇 장 녹는 것은 흔한 일입니다. 특히 부세파란드라는 환경이 바뀌면 잎을 떨구었다가 뿌리줄기에서 새잎을 냅니다. 뿌리줄기가 단단하면 기다립니다.</li>
<li>자바펀 잎 뒷면의 갈색·검은 점은 대부분 포자주머니이고, 잎 끝에 작은 새끼 포기가 생기기도 합니다. 병이 아닙니다.</li>
<li>뿌리줄기가 물러지고 냄새가 나면 썩는 것이므로, 무른 부분을 잘라 내고 단단한 부분만 다시 붙입니다.</li>
</ul>
<h2>빛과 이끼</h2>
<p>활착 수초는 잎이 오래 달려 있어, 빛이 강한 자리에서는 잎 위에 이끼가 끼기 쉽습니다. 조명 바로 아래보다는 유목 그늘이나 키 큰 수초 아래처럼 빛이 한 번 걸러지는 자리가 잘 맞습니다. 잎에 붓이끼나 점 이끼가 끼었다면 조명 시간을 줄이고, 심하게 낀 오래된 잎은 잎자루째 잘라 냅니다.</p>
<h2>나누어 늘리기</h2>
<p>뿌리줄기가 길게 자라면 깨끗한 가위로 잘라 포기를 나눌 수 있습니다. 조각마다 잎이 서너 장 이상 남도록 자르면 회복이 빠릅니다. 자른 조각은 같은 방법으로 다른 돌이나 유목에 붙입니다.</p>
<h2>주요 활착 수초</h2>
<table><thead><tr><th>수초</th><th>자라는 속도</th><th>특징</th></tr></thead><tbody>
<tr><td>아누비아스 나나</td><td>아주 느림</td><td>잎이 두껍고 튼튼해 수초를 뜯는 물고기와도 비교적 잘 지냅니다.</td></tr>
<tr><td>자바펀(미크로소리움)</td><td>느림</td><td>잎 끝의 새끼 포기를 떼어 붙이면 쉽게 늘어납니다.</td></tr>
<tr><td>부세파란드라</td><td>아주 느림</td><td>환경이 바뀌면 잎을 떨구는 일이 잦습니다. 물살이 조금 있는 자리를 좋아합니다.</td></tr>
<tr><td>볼비티스</td><td>느림</td><td>물살이 닿는 자리에서 잘 자랍니다. 자리를 잡으면 꽤 크게 자랍니다.</td></tr>
<tr><td>윌로모스·크리스마스모스</td><td>보통</td><td>얇게 펴서 감아 붙이고, 길어지면 가위로 다듬습니다.</td></tr>
</tbody></table>
<h2>마리모에는 붙이지 않습니다</h2>
<p>마리모는 수초가 아니라 실 모양의 녹조가 공처럼 뭉친 것입니다. 표면이 단단하지 않아 다른 수초가 뿌리를 내려 붙을 수 없고, 무언가로 덮이면 그 부분에 빛이 닿지 않아 갈색으로 변합니다. 마리모는 바닥에 따로 두고, 가끔 굴려서 모든 면에 빛이 닿게 해 주면 둥근 모양이 유지됩니다. 시원한 물을 좋아하므로 수온이 높은 어항에서는 상태가 나빠질 수 있습니다.</p>
<h2>시뮬레이터에서 해 보기</h2>
<p>수조다 시뮬레이터에서 활착 수초를 돌이나 유목 위로 끌어가면 "여기에 활착" 표시가 나타나고, 손을 떼면 그 자리에 붙습니다. 바닥 위에서는 "돌·유목 위로 끌면 활착"이라고 알려 줍니다. 겹친 돌·유목·수초는 선택한 뒤 ⧉ 버튼으로 앞뒤 순서를 바꿀 수 있고, 미리보기로 몇 달 뒤 얼마나 자라는지도 볼 수 있습니다.</p>
'''),
 'en': dict(dir='en/', title='How to attach epiphyte plants: anubias, Java fern, Bucephalandra and moss',
  desc='Why the rhizome must not be buried, how to tie or glue plants to stone and wood, how long they take to grip, and why a marimo ball is not something to plant on.',
  by='Written by: Seongmin Kim · December 4, 2026',
  body='''
<p>Anubias, Java fern (Microsorum), Bucephalandra, Bolbitis and most aquarium mosses are not planted in the substrate. They are <b>epiphytes: plants that grow attached to stone or wood</b>. They get by in low light and without added CO₂, which is why they are so often recommended for a first tank, but planted the wrong way they can melt within weeks.</p>
<h2>Do not bury the rhizome</h2>
<p>The thick stem that the leaves of an anubias or Java fern grow from is the rhizome. Buried in the substrate it gets little water movement and tends to rot, and once it rots the leaves drop one by one. So these plants are fixed to the surface of a stone or a piece of wood with the rhizome out in the water. The thin roots can touch or enter the substrate without harm.</p>
<p>If you do want one on the floor, rest the rhizome on top of the substrate and cover only the thin roots lightly, or hold it down with a small stone.</p>
<h2>Three ways to attach them</h2>
<table><thead><tr><th>Method</th><th>How</th><th>Worth knowing</th></tr></thead><tbody>
<tr><td>Tying with thread</td><td>Hold the rhizome against the stone or branch and wind thread around three or four times.</td><td>Cotton thread breaks down after some weeks, by which time the roots have usually gripped. Fishing line or nylon thread does not break down and stays.</td></tr>
<tr><td>Superglue (gel type)</td><td>Dab the plant and the stone dry, put small dots on the underside of the rhizome or on the roots, and hold for about 30 seconds.</td><td>It may turn white as it cures. Keep it off leaves and growing tips, and let it set before it goes under water.</td></tr>
<tr><td>Wedging</td><td>Push the rhizome gently into a gap between stones or a crack in the wood.</td><td>The simplest way, but fish or the current can pull it loose, so watch it until it has settled.</td></tr>
</tbody></table>
<p>Moss is spread thin and wound on with several turns of thread, or sandwiched in stainless mesh laid over a stone. A thick clump gets no light or flow inside and turns brown, so spreading it thin matters.</p>
<h2>How long they take to settle</h2>
<p>Epiphytes grow slowly. New roots usually need several weeks to a month or two to grip the surface, and until then the thread or glue does the holding. A new anubias leaf every few weeks is normal, so a plant that hardly seems to change is not a problem.</p>
<ul>
<li>Losing a few leaves just after a move is common. Bucephalandra in particular sheds leaves when conditions change and then grows new ones from the rhizome. If the rhizome is firm, wait.</li>
<li>Brown or black dots on the underside of Java fern leaves are mostly spore cases, and small plantlets can form at leaf tips. Neither is a disease.</li>
<li>A rhizome that turns soft and smells is rotting: cut away the soft part and re-attach only what is firm.</li>
</ul>
<h2>Light and algae</h2>
<p>Because their leaves last a long time, epiphytes collect algae in strong light. They do better in filtered light, such as in the shade of the wood or under taller plants, than directly below the lamp. If brush algae or spot algae appears on the leaves, shorten the lighting period and cut badly affected old leaves off at the stalk.</p>
<h2>Dividing them</h2>
<p>A rhizome that has grown long can be cut with clean scissors to make more plants. Pieces with three or four leaves or more recover fastest. Attach each piece to another stone or branch in the same way.</p>
<h2>Common epiphytes</h2>
<table><thead><tr><th>Plant</th><th>Growth</th><th>Notes</th></tr></thead><tbody>
<tr><td>Anubias nana</td><td>Very slow</td><td>Thick, tough leaves; copes fairly well with fish that nibble plants.</td></tr>
<tr><td>Java fern (Microsorum)</td><td>Slow</td><td>Plantlets from the leaf tips can be removed and attached to make more.</td></tr>
<tr><td>Bucephalandra</td><td>Very slow</td><td>Often drops leaves after a change; likes a little current.</td></tr>
<tr><td>Bolbitis</td><td>Slow</td><td>Grows best where the flow reaches it, and gets fairly large once settled.</td></tr>
<tr><td>Willow moss, Christmas moss</td><td>Moderate</td><td>Spread thin and wind on; trim with scissors when it gets long.</td></tr>
</tbody></table>
<h2>Not on a marimo ball</h2>
<p>A marimo is not a plant but a ball of filamentous green algae. Its surface is not firm enough for another plant's roots to grip, and whatever covers it shades that part, which then turns brown. Keep a marimo on the floor on its own and roll it now and then so that every side gets light and it stays round. It prefers cool water and may decline in a warm tank.</p>
<h2>Try it in the simulator</h2>
<p>In the Sujoda simulator, drag an epiphyte over a stone or a piece of wood and a "Ties on here" label appears; let go and it attaches there. Over the floor the label says to drag it onto stone or wood. Overlapping stones, wood and plants can be reordered with the ⧉ button once selected, and the preview shows how much everything will have grown some months on.</p>
'''),
 'ja': dict(dir='ja/', title='活着水草の付け方：アヌビアス・ミクロソリウム・ブセ・モス',
  desc='根茎を埋めずに石や流木へ付ける方法、糸と接着剤の使い方、根付くまでの期間と管理、マリモが活着先にならない理由をまとめました。',
  by='執筆: Seongmin Kim · 2026年12月4日',
  body='''
<p>アヌビアス、ミクロソリウム、ブセファランドラ、ボルビティス、そして多くのモスは、底床に植える水草ではなく<b>石や流木に付いて育つ活着水草</b>です。弱い光でも育ち、CO₂を添加しなくてもよいため最初の水槽によくすすめられますが、植え方を間違えると数週間で溶けてしまうこともあります。</p>
<h2>根茎は埋めません</h2>
<p>アヌビアスやミクロソリウムで葉が出ている太い茎を根茎といいます。ここが底床に埋まると水が通りにくく腐りやすくなり、腐り始めると葉が一枚ずつ落ちていきます。そのため活着水草は、根茎が水中に出るように石や流木の表面へ固定します。細い根は底床に触れたり入ったりしても問題ありません。</p>
<p>どうしても底に置きたい場合は、根茎を底床の上に載せ、細い根だけを軽く覆うか小石で押さえます。</p>
<h2>付け方は3通り</h2>
<table><thead><tr><th>方法</th><th>やり方</th><th>知っておくこと</th></tr></thead><tbody>
<tr><td>糸で巻く</td><td>根茎を石や枝に当て、糸を3〜4回巻いて結びます。</td><td>木綿糸は数週間で朽ちてなくなり、その間に根が付きます。テグスやナイロン糸は朽ちずに残ります。</td></tr>
<tr><td>瞬間接着剤(ゼリー状)</td><td>水草と石の水気を軽く拭き、根茎の下側や根に小さく点付けして30秒ほど押さえます。</td><td>固まると白くなることがあります。葉や成長点に付けないようにし、固まってから水に入れます。</td></tr>
<tr><td>すき間に挟む</td><td>石と石の間や流木の割れ目に、根茎を軽く挟みます。</td><td>いちばん手軽ですが、魚や水流で外れることがあるので、落ち着くまで様子を見ます。</td></tr>
</tbody></table>
<p>モスは薄く広げて糸を何度も巻くか、ステンレスネットに挟んで石の上に置きます。厚く固めて付けると内側に光と水が届かず茶色くなるので、薄く広げることが大切です。</p>
<h2>根付くまでの時間</h2>
<p>活着水草はゆっくり育ちます。新しい根が石や流木の表面をつかむまで、ふつう数週間から1〜2か月かかり、それまでは糸や接着剤が代わりに支えます。アヌビアスは数週間に葉が1枚出る程度がふつうなので、目立った変化がなくても心配はいりません。</p>
<ul>
<li>移した直後に葉が数枚溶けるのはよくあることです。とくにブセファランドラは環境が変わると葉を落とし、その後根茎から新しい葉を出します。根茎がかたければ待ちます。</li>
<li>ミクロソリウムの葉裏の茶色や黒の点はほとんどが胞子のうで、葉先に小さな子株ができることもあります。病気ではありません。</li>
<li>根茎がやわらかくなり臭う場合は腐っているので、やわらかい部分を切り取り、かたい部分だけを付け直します。</li>
</ul>
<h2>光とコケ</h2>
<p>活着水草は葉が長く残るため、光が強い場所では葉の上にコケが付きやすくなります。照明の真下より、流木の陰や背の高い水草の下のように光が一度さえぎられる場所が向いています。葉に黒ひげゴケや斑点状のコケが付いたら照明時間を短くし、ひどく付いた古い葉は葉柄ごと切り取ります。</p>
<h2>株分けで増やす</h2>
<p>根茎が長く伸びたら、清潔なハサミで切って株を分けられます。それぞれに葉が3〜4枚以上残るように切ると回復が早くなります。切った株は同じ方法で別の石や流木に付けます。</p>
<h2>おもな活着水草</h2>
<table><thead><tr><th>水草</th><th>成長</th><th>特徴</th></tr></thead><tbody>
<tr><td>アヌビアス・ナナ</td><td>とても遅い</td><td>葉が厚く丈夫で、水草をかじる魚とも比較的うまくいきます。</td></tr>
<tr><td>ミクロソリウム</td><td>遅い</td><td>葉先の子株を取って付ければ簡単に増やせます。</td></tr>
<tr><td>ブセファランドラ</td><td>とても遅い</td><td>環境が変わると葉を落としやすい水草です。少し水流のある場所を好みます。</td></tr>
<tr><td>ボルビティス</td><td>遅い</td><td>水流が当たる場所でよく育ち、根付くとかなり大きくなります。</td></tr>
<tr><td>ウィローモス・クリスマスモス</td><td>ふつう</td><td>薄く広げて巻き付け、伸びたらハサミで整えます。</td></tr>
</tbody></table>
<h2>マリモには付けません</h2>
<p>マリモは水草ではなく、糸状の緑藻が球のように集まったものです。表面がかたくないため他の水草が根を張って付くことはできず、何かに覆われた部分は光が当たらず茶色くなります。マリモは底に単独で置き、ときどき転がして全体に光が当たるようにすると丸い形が保たれます。冷たい水を好むので、水温の高い水槽では調子を崩すことがあります。</p>
<h2>シミュレーターで試す</h2>
<p>スジョダのシミュレーターで活着水草を石や流木の上へドラッグすると「ここに活着」と表示され、指を離すとその場所に付きます。底床の上では「石や流木の上へドラッグで活着」と案内されます。重なった石・流木・水草は、選んでから ⧉ ボタンで前後の順番を変えられ、プレビューで数か月後にどれだけ育つかも確認できます。</p>
'''),
}
for lang, a in A.items():
    s = open(R + a['dir'] + TPL + '.html', encoding='utf-8').read()
    t0 = re.search(r'<title>(.*?) \| ', s).group(1)
    d0 = re.search(r'<meta name="description" content="(.*?)" />', s).group(1)
    assert s.count(t0) >= 3 and s.count(d0) >= 3, lang
    s = s.replace(t0, a['title']).replace(d0, a['desc']).replace(TPL, SLUG)
    i = s.index('<p class="muted">', s.index('<main>')); j = s.index('<a class="cta"')
    k = s.index('</p>', i) + 4
    s = s[:i] + '<p class="muted">' + a['by'] + '</p>\n' + a['body'].strip('\n') + '\n\n' + s[j:]
    assert 'acclimation' not in s and '물맞댐' not in s and 'quarantine' not in s.lower() and '水合わせ' not in s, lang
    open(R + a['dir'] + SLUG + '.html', 'w', encoding='utf-8').write(s)
    # article list: new card first after the acclimation card
    p = R + a['dir'] + 'articles.html'; L = open(p, encoding='utf-8').read()
    if SLUG not in L:
        m = re.search(r'<article class="card"><h3><a href="article-acclimation\.html">.*?</article>', L)
        card = f'<article class="card"><h3><a href="{SLUG}.html">{a["title"]}</a></h3><p class="muted" style="margin:4px 0 0">{a["desc"]}</p></article>'
        L = L[:m.end()] + card + L[m.end():]; open(p, 'w', encoding='utf-8').write(L)
# sitemap
p = R + 'sitemap.xml'; X = open(p, encoding='utf-8').read()
if SLUG not in X:
    lines = [l for l in X.split('\n') if 'article-acclimation' in l]; assert len(lines) == 3
    last = X.index(lines[-1]) + len(lines[-1])
    X = X[:last] + '\n' + '\n'.join(l.replace('article-acclimation', SLUG) for l in lines) + X[last:]
    open(p, 'w', encoding='utf-8').write(X)
print('ok')
