import re, os
os.chdir('/home/user/aquaplanner')
T = {
'ko': dict(
 title='아쿠아플래너 개발 마일스톤',
 desc='어항 시뮬레이터 아쿠아플래너가 r8부터 r29까지 어떻게 만들어졌는지, 단계별 주요 변경과 앞으로의 고도화 방향을 정리했습니다.',
 by='작성: Seongmin Kim · 2026년 12월 1일',
 toc=['개요','서비스 공개','거북이항','생물 확장','화면 정리','초보자 안내','고도화 방향'],
 h_over='개요', ver='버전', chg='주요 변경',
 over1='아쿠아플래너는 현재 <b>v2026.11.30-r29</b>이며, <a href="https://aquaplanner.kr">aquaplanner.kr</a>에서 누구나 무료로 쓸 수 있습니다. 어항 레이아웃과 물고기·새우·거북이 생태를 미리 계산해 보는 웹앱에 한국어·영어·일본어 가이드를 함께 제공합니다.',
 facts=[('서비스명','아쿠아플래너 / AquaPlanner / アクアプランナー'),('주소','https://aquaplanner.kr'),('앱 버전','v2026.11.30-r29'),('지원 언어','한국어, 영어, 일본어'),('콘텐츠','언어별 가이드 글 14편, 생물·수초·구조물 도감')],
 over2='앱은 생물 궁합(수온·pH·식성·생활층), 수질 사이클과 이끼 성장, 여과·히터·조명 장비와 전기세를 한 화면에서 계산합니다. 사진을 올리면 레이아웃을 자동으로 잡아 주고, 경험 수준별 추천 세팅을 바로 적용할 수 있습니다.',
 over3='아래는 r8부터 r29까지 다섯 단계로 쌓아 온 과정입니다. 최근 단계가 위에 오고, 각 표 안에서도 최신 버전이 위에 있습니다.',
 ms=[
  ('m5','마일스톤 5 · 서비스 공개','r24~r29','앱을 aquaplanner.kr로 정식 공개하고, 처음 온 사람도 바로 시작할 수 있도록 첫 화면과 가이드 콘텐츠를 갖췄습니다.',[
   ('r29','첫 방문 시 빈 어항과 시작 안내 카드(추천 세팅·거북이항·직접 꾸미기·사진으로 시작), 저장한 세팅은 이어서 열기. 가이드 글 10편 추가(언어별 14편), 사이트 로고를 아쿠아플래너로 통일'),
   ('r28','대표 주소를 https://aquaplanner.kr로 통일'),
   ('r26~r27','검색 결과에 맞게 페이지 제목·설명 정리'),
   ('r25','도메인 aquaplanner.kr과 브랜드명 아쿠아플래너 / AquaPlanner / アクアプランナー 확정'),
   ('r24','3개 언어 사이트 구성: 도감, 가이드 글, 소개, 개인정보처리방침')]),
  ('m4','마일스톤 4 · 거북이항 고도화','r16~r23','',[
   ('r23','육지와 램프 간격 확보, 거북이가 육지로 오를 때 램프에 가려 사라지던 문제 수정'),
   ('r22','수위와 상관없이 거북이 램프 빛줄기가 보이도록 수정(선형 그라데이션, 최소 길이)'),
   ('r21','거북이항 기본 수위 80%, 경사로를 계단처럼 오르내리는 동작, 거북이 3종(커먼 머스크·레이저백·테라핀)으로 정리'),
   ('r20','천장형 조명 추가: 트랙 스팟 3구(45W)·5구(100W), 펜던트 2구(60W)'),
   ('r19','육지가 수위를 따라 움직임, 수조 밖 거치 시 램프를 더 높게, 히터가 항상 물에 잠기도록(기울임·눕힘, 간격 경고)'),
   ('r18','육지를 수조 위 거치형·좌우 부착형으로 정리, 자연석 바스킹 삭제, 레이아웃·생물 목록 페이지 나누기(10개씩)'),
   ('r17','테라핀 세팅 반영: 수조 위 거치형 육지(토퍼)와 낮은 수위, 어색한 구조물 정리'),
   ('r16','거북이 종을 가정에서 많이 기르는 종 위주로 교체, 육지 모양 개선')]),
  ('m3','마일스톤 3 · 생물·구조물 확장','r14~r15','',[
   ('r15','열대어 24종 추가(새 무늬 9종), 거북이·거북이항 구조물 추가, 거북이항 입문~고수 추천 세팅 4종'),
   ('r14','사진 분석 뒤 레이아웃에 표시되는 라벨을 생물·수초·구조물별 아이콘으로 표시')]),
  ('m2','마일스톤 2 · 화면 구조 정리','r12~r13','',[
   ('r13','수조 탭 줄바꿈 깨짐 수정, 상세에 장비별 전기세 정리, 상단 버튼을 레이아웃 변경·생물 추가 두 개로 정리'),
   ('r12','수조 선택을 레이아웃 변경의 수조 탭으로 이동, 상세에 수조·레이아웃·생물 세팅 요약 표시')]),
  ('m1','마일스톤 1 · 초보자 안내','r8~r11','',[
   ('r11','이끼 성장 모델 재작성(시간 단위 계산, 조명·영양·수초 경쟁), 이끼 표현 강화, 날짜만 초기화'),
   ('r10','생물 상세에서 "권장 값으로 적용" 버튼 추가(필요 장비·수질을 자동으로 맞춤)'),
   ('r9','입문·초보·중수·고수 추천 세팅을 한 번에 적용하는 기능'),
   ('r8','자동 배치안에 실제 레이아웃 이미지 사용, 수초 탭 개수 표시 오류 수정')])],
 h_next='고도화 방향',
 next1='다음 개발은 세 단계로 갑니다. 지금 기능을 더 편하게 만들고, 계산을 실제 어항에 가깝게 다듬은 뒤, 사용자끼리 나누는 서비스로 넓힙니다. 1단계는 현재 앱 구조 안에서 바로 만들 수 있고, 3단계의 갤러리 공유는 로그인과 서버 저장소가 있어야 합니다.',
 road=[('1단계 · 쓰기 편하게',[('세팅 여러 개 저장','지금은 하나만 저장됩니다. 이름을 붙여 여러 어항을 저장하고 비교합니다.'),('공유 링크·이미지 저장','세팅을 주소 하나로 보내거나 어항 그림을 이미지로 저장합니다.'),('물잡이·환수 일정 알림','세팅에 맞춘 관리 일정을 만들고 달력에 추가합니다.'),('휴대폰 터치 편집 개선','작은 화면에서 구조물을 옮기고 크기를 바꾸기 쉽게 합니다.')]),
  ('2단계 · 더 정확한 시뮬레이션',[('수질 측정 기록','실제 측정값을 입력하면 그래프로 보여 주고 시뮬레이션과 비교합니다.'),('수질 항목 확장','GH·KH·인산염을 더해 수초·이끼 계산을 더 정확하게 합니다.'),('성장·번식·질병','물고기가 자라고 늘어나는 상황과 스트레스에 따른 질병 위험을 보여 줍니다.'),('도감 확대','생물·수초·장비 종류를 늘리고 자주 찾는 종부터 더합니다.')]),
  ('3단계 · 함께 쓰는 서비스',[('레이아웃 갤러리','다른 사용자의 어항 세팅을 보고 내 어항으로 불러옵니다.'),('사진 분석 정확도','실제 어항 사진에서 생물과 수초를 더 정확하게 알아봅니다.'),('앱 설치·오프라인','홈 화면에 설치하고 인터넷이 없어도 씁니다.'),('새 어항 유형','해수항, 비바리움·팔루다리움 등으로 넓힙니다.')])],
 contact='기능 제안이나 버그 제보는 <a href="about.html">소개·문의</a> 페이지의 메일로 보내 주세요.',
 card='r8부터 r29까지 시뮬레이터가 만들어진 과정과 앞으로의 고도화 방향을 정리했습니다.'),
'en': dict(
 title='AquaPlanner Development Milestones',
 desc='How the AquaPlanner aquarium simulator was built from r8 to r29: the key changes at each stage and where development goes next.',
 by='Written by: Seongmin Kim · December 1, 2026',
 toc=['Overview','Public launch','Turtle tanks','More species','UI cleanup','Beginner help','Roadmap'],
 h_over='Overview', ver='Version', chg='Key changes',
 over1='AquaPlanner is currently at <b>v2026.11.30-r29</b> and is free for anyone to use at <a href="https://aquaplanner.kr">aquaplanner.kr</a>. It is a web app for planning an aquarium layout and simulating the ecology of fish, shrimp and turtles before you set anything up, with guides in Korean, English and Japanese.',
 facts=[('Name','아쿠아플래너 / AquaPlanner / アクアプランナー'),('Address','https://aquaplanner.kr'),('App version','v2026.11.30-r29'),('Languages','Korean, English, Japanese'),('Content','14 guides per language; species, plant and decor guide')],
 over2='On one screen the app checks livestock compatibility (temperature, pH, diet, swimming level), models the nitrogen cycle and algae growth, and works out filtration, heating and lighting along with their electricity cost. Upload a photo and it lays out the tank for you, or apply a recommended setup for your experience level in one tap.',
 over3='Below is how the app was built up in five stages from r8 to r29. The most recent stage comes first, and within each table the newest version is on top.',
 ms=[
  ('m5','Milestone 5 · Public launch','r24–r29','The app launched publicly at aquaplanner.kr, with a first screen and guide content that let first-time visitors start right away.',[
   ('r29','First visit opens an empty tank with a getting-started card (recommended setups, turtle tank, build your own, start from a photo); saved setups reopen where you left off. 10 new guides (14 per language); site logo unified as AquaPlanner'),
   ('r28','Canonical address unified as https://aquaplanner.kr'),
   ('r26–r27','Page titles and descriptions tidied for search results'),
   ('r25','Domain aquaplanner.kr and brand name 아쿠아플래너 / AquaPlanner / アクアプランナー finalized'),
   ('r24','Three-language site: species guide, articles, about page, privacy policy')]),
  ('m4','Milestone 4 · Better turtle tanks','r16–r23','',[
   ('r23','More space between the basking dock and the lamp; fixed turtles disappearing behind the lamp when climbing onto the dock'),
   ('r22','Turtle lamp light beam now shows at any water level (linear gradient, minimum length)'),
   ('r21','Turtle tank default water level 80%, step-by-step climbing on the ramp, turtle lineup trimmed to three (common musk, razorback musk, terrapin)'),
   ('r20','Ceiling lights added: 3-head (45 W) and 5-head (100 W) track spots, 2-head pendant (60 W)'),
   ('r19','Dock follows the water level, lamp mounted higher when placed outside the tank, heater always stays submerged (tilted or laid flat, clearance warning)'),
   ('r18','Docks reorganized into tank-top and side-mounted types, natural-stone basking removed, layout and livestock lists paged (10 per page)'),
   ('r17','Terrapin setup: tank-top basking dock (topper) with a low water level, awkward decor removed'),
   ('r16','Turtle species replaced with those commonly kept at home, improved dock shapes')]),
  ('m3','Milestone 3 · More species and decor','r14–r15','',[
   ('r15','24 tropical fish added (9 new body patterns), turtles and turtle-tank decor added, four turtle-tank setups from beginner to expert'),
   ('r14','Labels shown on the layout after photo analysis now use icons for livestock, plants and decor')]),
  ('m2','Milestone 2 · UI cleanup','r12–r13','',[
   ('r13','Fixed broken line wrapping on the tank tab, per-device electricity cost in Details, top buttons reduced to Change layout and Add livestock'),
   ('r12','Tank selection moved to the Tank tab under Change layout, Details shows a summary of tank, layout and livestock')]),
  ('m1','Milestone 1 · Beginner help','r8–r11','',[
   ('r11','Algae growth model rewritten (hourly steps; light, nutrients and plant competition), stronger algae visuals, reset the date only'),
   ('r10','"Apply recommended values" button in livestock details (sets up the required equipment and water automatically)'),
   ('r9','One-tap recommended setups for beginner, novice, intermediate and expert'),
   ('r8','Auto-arrange uses real layout images, fixed the plant tab count')])],
 h_next='Roadmap',
 next1='The next round of work comes in three stages: make the current features easier to use, bring the calculations closer to a real tank, then grow into a service users share with each other. Stage 1 fits inside the current app; the gallery in stage 3 needs sign-in and server storage.',
 road=[('Stage 1 · Easier to use',[('Multiple saved setups','Only one setup can be saved today. Save several tanks by name and compare them.'),('Share links and images','Send a setup as a single link, or save the tank picture as an image.'),('Cycling and water-change reminders','Build a care schedule for your setup and add it to your calendar.'),('Better touch editing on phones','Make it easier to move and resize decor on small screens.')]),
  ('Stage 2 · More accurate simulation',[('Water test log','Enter real test results, see them as a chart and compare them with the simulation.'),('More water parameters','Add GH, KH and phosphate for more accurate plant and algae calculations.'),('Growth, breeding and disease','Show fish growing and multiplying, and the disease risk that comes with stress.'),('Bigger species guide','Add more livestock, plants and equipment, starting with the most searched.')]),
  ('Stage 3 · Shared with others',[('Layout gallery','Browse other users\' setups and load them into your own tank.'),('Better photo analysis','Recognize livestock and plants in real aquarium photos more accurately.'),('Install and offline use','Install to your home screen and use it without a connection.'),('New tank types','Expand to marine tanks, vivariums and paludariums.')])],
 contact='Send feature ideas or bug reports to the email address on the <a href="about.html">About &amp; Contact</a> page.',
 card='How the simulator was built from r8 to r29, and where development goes next.'),
'ja': dict(
 title='アクアプランナー開発マイルストーン',
 desc='水槽シミュレーター「アクアプランナー」がr8からr29までどのように作られてきたか、段階ごとの主な変更と今後の開発方針をまとめました。',
 by='執筆: Seongmin Kim · 2026年12月1日',
 toc=['概要','サービス公開','カメ水槽','生体の拡充','画面の整理','初心者ガイド','今後の方針'],
 h_over='概要', ver='バージョン', chg='主な変更',
 over1='アクアプランナーは現在 <b>v2026.11.30-r29</b> で、<a href="https://aquaplanner.kr">aquaplanner.kr</a> から誰でも無料で使えます。水槽レイアウトと魚・エビ・カメの生態を事前にシミュレーションできるウェブアプリで、韓国語・英語・日本語のガイドも用意しています。',
 facts=[('サービス名','아쿠아플래너 / AquaPlanner / アクアプランナー'),('URL','https://aquaplanner.kr'),('アプリのバージョン','v2026.11.30-r29'),('対応言語','韓国語・英語・日本語'),('コンテンツ','言語ごとにガイド記事14本、生体・水草・レイアウト素材図鑑')],
 over2='アプリは生体の相性（水温・pH・食性・遊泳層）、水質サイクルとコケの成長、ろ過・ヒーター・照明機器とその電気代を一つの画面で計算します。写真をアップロードするとレイアウトを自動で組み、経験レベル別のおすすめセッティングもすぐに適用できます。',
 over3='以下はr8からr29まで5つの段階で積み上げてきた流れです。新しい段階が上にあり、各表の中でも最新バージョンが上に来ます。',
 ms=[
  ('m5','マイルストーン5 · サービス公開','r24〜r29','アプリをaquaplanner.krで正式公開し、初めての人でもすぐに始められるよう最初の画面とガイドコンテンツを整えました。',[
   ('r29','初回訪問時は空の水槽とスタートガイドカード（おすすめセッティング・カメ水槽・自分で作る・写真から始める）を表示、保存したセッティングは続きから開く。ガイド記事を10本追加（言語ごとに14本）、サイトロゴをアクアプランナーに統一'),
   ('r28','代表URLを https://aquaplanner.kr に統一'),
   ('r26〜r27','検索結果に合わせてページのタイトルと説明を整理'),
   ('r25','ドメインaquaplanner.krとブランド名 아쿠아플래너 / AquaPlanner / アクアプランナー を決定'),
   ('r24','3言語サイトを構成：図鑑、ガイド記事、紹介、プライバシーポリシー')]),
  ('m4','マイルストーン4 · カメ水槽の強化','r16〜r23','',[
   ('r23','陸場とランプの間隔を確保、カメが陸場に上がるときランプに隠れて消える問題を修正'),
   ('r22','水位にかかわらずカメ用ランプの光の帯が見えるよう修正（線形グラデーション、最小の長さ）'),
   ('r21','カメ水槽の標準水位を80%に、スロープを階段のように上り下りする動き、カメを3種（ニオイガメ・カブトニオイガメ・テラピン）に整理'),
   ('r20','天井照明を追加：トラックスポット3灯（45W）・5灯（100W）、ペンダント2灯（60W）'),
   ('r19','陸場が水位に合わせて動く、水槽外に設置する場合はランプを高めに、ヒーターが常に水中に沈むよう調整（傾け・寝かせ、間隔の警告）'),
   ('r18','陸場を水槽上設置型・左右取り付け型に整理、自然石のバスキングを削除、レイアウト・生体リストをページ分け（10件ずつ）'),
   ('r17','テラピンのセッティングを反映：水槽上設置型の陸場（トッパー）と低い水位、不自然なレイアウト素材を整理'),
   ('r16','カメの種類を家庭でよく飼われる種中心に入れ替え、陸場の形を改善')]),
  ('m3','マイルストーン3 · 生体・レイアウト素材の拡充','r14〜r15','',[
   ('r15','熱帯魚24種を追加（新しい模様9種）、カメとカメ水槽用素材を追加、カメ水槽の入門〜上級おすすめセッティング4種'),
   ('r14','写真分析後にレイアウトに表示されるラベルを生体・水草・素材別のアイコンで表示')]),
  ('m2','マイルストーン2 · 画面構成の整理','r12〜r13','',[
   ('r13','水槽タブの改行崩れを修正、詳細に機器別の電気代を整理、上部ボタンを「レイアウト変更」と「生体追加」の2つに整理'),
   ('r12','水槽の選択をレイアウト変更の水槽タブへ移動、詳細に水槽・レイアウト・生体セッティングの要約を表示')]),
  ('m1','マイルストーン1 · 初心者ガイド','r8〜r11','',[
   ('r11','コケの成長モデルを作り直し（時間単位の計算、照明・栄養・水草との競合）、コケの表現を強化、日付だけのリセット'),
   ('r10','生体の詳細に「推奨値を適用」ボタンを追加（必要な機器と水質を自動で設定）'),
   ('r9','入門・初級・中級・上級のおすすめセッティングを一度に適用する機能'),
   ('r8','自動配置に実際のレイアウト画像を使用、水草タブの件数表示の誤りを修正')])],
 h_next='今後の開発方針',
 next1='次の開発は3つの段階で進めます。いまの機能をもっと使いやすくし、計算を実際の水槽に近づけたうえで、ユーザー同士で共有できるサービスへ広げます。第1段階は今のアプリ構成のまま作れますが、第3段階のギャラリー共有にはログインとサーバー側の保存が必要です。',
 road=[('第1段階 · もっと使いやすく',[('複数のセッティングを保存','今は1つしか保存できません。名前を付けて複数の水槽を保存し、比べられるようにします。'),('共有リンク・画像保存','セッティングをURL一つで送ったり、水槽の絵を画像として保存したりします。'),('立ち上げ・水換えのリマインダー','セッティングに合わせた管理スケジュールを作り、カレンダーに追加します。'),('スマホのタッチ編集を改善','小さな画面でも素材を動かしたり大きさを変えたりしやすくします。')]),
  ('第2段階 · より正確なシミュレーション',[('水質測定の記録','実際の測定値を入力するとグラフで表示し、シミュレーションと比べます。'),('水質項目の追加','GH・KH・リン酸塩を加え、水草とコケの計算をより正確にします。'),('成長・繁殖・病気','魚が育って増える様子や、ストレスによる病気のリスクを表示します。'),('図鑑の拡充','生体・水草・機器の種類を、よく検索されるものから増やします。')]),
  ('第3段階 · みんなで使うサービス',[('レイアウトギャラリー','ほかのユーザーの水槽セッティングを見て、自分の水槽に読み込みます。'),('写真分析の精度','実際の水槽写真から生体や水草をより正確に認識します。'),('アプリのインストール・オフライン','ホーム画面にインストールし、インターネットがなくても使えるようにします。'),('新しい水槽タイプ','海水水槽、ビバリウム・パルダリウムなどへ広げます。')])],
 contact='機能のご提案や不具合の報告は、<a href="about.html">紹介・お問い合わせ</a>ページのメールアドレスまでお送りください。',
 card='r8からr29までシミュレーターが作られてきた流れと、今後の開発方針をまとめました。'),
}
def tbl(rows,d):
    return f'<table><thead><tr><th>{d["ver"]}</th><th>{d["chg"]}</th></tr></thead><tbody>'+''.join(f'<tr><td>{v}</td><td>{c}</td></tr>' for v,c in rows)+'</tbody></table>'
for lang,d in T.items():
    pre='' if lang=='ko' else lang+'/'
    src=open(pre+'article-turtle.html',encoding='utf-8').read()
    head=src[:src.find('<body')]
    head=re.sub(r'<title>(.*?) \| ',lambda m:'<title>'+d['title']+' | ',head)
    for k in ['name="description"','property="og:title"','property="og:description"']:
        val=d['title'] if 'title' in k else d['desc']
        head=re.sub(re.escape(k)+r' content="[^"]*"',k+' content="'+val.replace('\\','')+'"',head)
    head=head.replace('article-turtle.html','devlog.html')
    head=head.replace('</style>','.ms{font-size:.85rem;color:var(--muted);font-weight:400}td:first-child{white-space:nowrap;font-weight:700;color:#7dd3fc}.road li{margin:4px 0}th{white-space:nowrap}.facts td{white-space:normal!important;font-weight:400!important;color:inherit!important}\n</style>',1)
    b=src[src.find('<body'):src.find('<main>')]
    b=b.replace('article-turtle.html','devlog.html')
    b=re.sub(r'(<nav>.*?)<a href="articles.html">',r'\1<a href="articles.html" class="on">',b,count=1,flags=re.S) if 'class="on">' not in b.split('<nav>')[-1] else b
    ids=['overview','m5','m4','m3','m2','m1','next']
    toc='<nav class="toc">'+''.join(f'<a href="#{i}">{t}</a>' for i,t in zip(ids,d['toc']))+'</nav>'
    facts='<table class="facts"><tbody>'+''.join(f'<tr><th>{a}</th><td>{c}</td></tr>' for a,c in d['facts'])+'</tbody></table>'
    mss=''
    for mid,h,rng,intro,rows in d['ms']:
        mss+=f'\n<h2 id="{mid}">{h} <span class="ms">({rng})</span></h2>\n'+(f'<p>{intro}</p>\n' if intro else '')+tbl(rows,d)+'\n'
    road=''.join(f'<h3>{h}</h3>\n<ul class="road">'+''.join(f'<li><b>{a}</b>: {c}</li>' for a,c in items)+'</ul>\n' for h,items in d['road'])
    main=f'''<main>
<h1>{d["title"]}</h1>
<p class="lead">{d["desc"]}</p>
<p class="muted">{d["by"]}</p>
{toc}

<h2 id="overview">{d["h_over"]}</h2>
<p>{d["over1"]}</p>
{facts}
<p>{d["over2"]}</p>
<p>{d["over3"]}</p>
{mss}
<h2 id="next">{d["h_next"]}</h2>
<p>{d["next1"]}</p>
{road}<p class="muted">{d["contact"]}</p>
'''
    tail=src[src.find('<div class="ad-slot"'):]
    open(pre+'devlog.html','w',encoding='utf-8').write(head+b+main+'\n'+tail)
    # articles card
    ap=pre+'articles.html'; a=open(ap,encoding='utf-8').read()
    if 'devlog.html' not in a:
        i=a.find('</article></div>', a.find('article-layout.html'))
        card=f'<article class="card"><h3><a href="devlog.html">{d["title"]}</a></h3><p class="muted" style="margin:4px 0 0">{d["card"]}</p></article>'
        a=a[:i+10]+card+a[i+10:]; open(ap,'w',encoding='utf-8').write(a)
# sitemap
s=open('sitemap.xml',encoding='utf-8').read()
s=re.sub(r'\s*<url><loc>https://aquaplanner.kr/(en/|ja/)?devlog.html</loc>.*?</url>','',s)
alt=''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="https://aquaplanner.kr/{p}devlog.html"/>' for l,p in [('ko',''),('en','en/'),('ja','ja/')])
add=''.join(f'  <url><loc>https://aquaplanner.kr/{p}devlog.html</loc><lastmod>2026-12-01</lastmod>{alt}</url>\n' for p in ['','en/','ja/'])
s=s.replace('</urlset>',add+'</urlset>'); open('sitemap.xml','w',encoding='utf-8').write(s)
print('ok')
