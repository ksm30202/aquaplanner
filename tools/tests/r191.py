# r191: "which fish did I catch?" — photo beside the candidates of a group, telling points, protected / invasive notes, link to real photos
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""  <div id="paSheet" class="pa-sheet" hidden></div>
""", """  <div id="findModal" class="modal-backdrop">
    <div class="modal-card">
      <div class="card-title" style="margin-bottom:0;"><span id="findTitle">🎣 채집한 물고기 찾기</span></div>
      <div id="findBody"></div>
    </div>
  </div>
  <div id="paSheet" class="pa-sheet" hidden></div>
""")
rep("""      <button id="btnHomePreset" type="button" class="ps-banner" data-preset-open="1">""", """      <button id="btnHomeFind" type="button" class="ps-banner" data-find-open="1"><span id="txtHomeFind">🎣 탐어에서 잡은 물고기, 무슨 종일까?</span><b id="txtHomeFindGo">찾기 ›</b></button>
      <button id="btnHomePreset" type="button" class="ps-banner" data-preset-open="1">""")
rep("    .home-stock[hidden] { display: none; }\n", """    .home-stock[hidden] { display: none; }
    .find-photo { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
    .find-photo img { max-width: 100%; max-height: 220px; border-radius: 12px; display: block; }
    .find-photo.has { position: sticky; top: -18px; z-index: 2; background: inherit; padding: 6px 0; justify-content: center; }
    .find-note { font-size: 12px; color: var(--muted); line-height: 1.5; margin: 6px 0; }
    .find-groups { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin: 8px 0; }
    .find-group { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 6px; border-radius: 12px; border: 1px solid rgba(56, 189, 248, 0.3); background: rgba(148, 163, 184, 0.08); color: inherit; font: inherit; font-size: 13px; cursor: pointer; text-align: center; }
    .find-group.on { border-color: #2dd4bf; background: rgba(45, 212, 191, 0.16); }
    .find-group small { color: var(--muted); font-size: 11px; line-height: 1.35; }
    .find-group canvas { width: 102px; height: 66px; }
    .find-warn { border-radius: 10px; padding: 8px 10px; font-size: 12.5px; line-height: 1.5; background: rgba(245, 158, 11, 0.14); border: 1px solid rgba(245, 158, 11, 0.45); margin: 8px 0; }
    .find-list { display: grid; gap: 8px; }
    .find-card { display: grid; grid-template-columns: 112px 1fr; gap: 10px; align-items: center; padding: 8px; border-radius: 12px; background: rgba(148, 163, 184, 0.08); }
    .find-card canvas { width: 112px; height: 72px; border-radius: 8px; background: #123a5c; }
    .find-card b { font-size: 14px; }
    .find-card .fc-key { font-size: 12.5px; line-height: 1.45; margin: 2px 0 4px; }
    .find-card .fc-meta { font-size: 11.5px; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .find-card a { color: var(--teal); font-weight: 700; }
    .find-tag { display: inline-block; padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(34, 197, 94, 0.18); color: #86efac; }
    :root[data-theme="light"] .find-tag { color: #166534; }
    :root[data-theme="light"] .find-card canvas { background: #1d5a86; }
""")
rep("      // ---- 📒 care notebook for the visitor's REAL tank", r"""      // ---- 🎣 "which fish did I catch?": the visitor's photo beside the candidates of a group, with the points that tell them apart.
      // The photo never leaves the device. Protected look-alikes and invasive species are named for each group.
      const FIND_GROUPS = [
        { k: 'bitter', rep: 'kr_lanceolate_bitterling', name: () => L('납자루·붕어류', 'Bitterlings & crucian', 'タナゴ・フナ類'), hint: () => L('옆으로 납작하고 체고가 높음', 'flat-sided, deep body', '側扁して体高が高い'),
          ids: ['kr_bitterling', 'kr_korean_bitterling', 'kr_rosy_bitterling', 'kr_lanceolate_bitterling', 'kr_striped_shiner', 'kr_sword_bitterling', 'kr_nakdong_bitterling', 'kr_rhombic_bitterling', 'kr_big_bitterling', 'kr_spiny_bitterling', 'kr_crucian'],
          warn: () => L('묵납자루·임실납자루·큰줄납자루·한강납줄개는 멸종위기 보호종이에요. 납자루류는 서로 매우 비슷하니 확실하지 않으면 그 자리에서 놓아주세요.', 'Several bitterlings (Acheilognathus signifer, A. somjinensis, A. majusculus, Rhodeus pseudosericeus) are protected endangered species. Bitterlings look very alike: if unsure, release it where you caught it.', 'ムクナプチャルなど数種のタナゴ類は絶滅危惧の保護種です。タナゴ類は互いによく似ているので、確信がなければその場で放してください。') },
        { k: 'chub', rep: 'kr_pale_chub', name: () => L('피라미·갈겨니·버들치류', 'Chubs & minnows', 'オイカワ・カワムツ類'), hint: () => L('날씬한 은빛 몸, 물 중층을 빠르게 헤엄', 'slim silvery body, fast mid-water swimmer', '細身の銀色、中層を速く泳ぐ'),
          ids: ['kr_pale_chub', 'kr_dark_chub', 'kr_korean_chub', 'kr_opsariichthys', 'kr_dace', 'kr_amur_minnow', 'kr_kumgang_minnow'],
          warn: () => L('버들가지·연준모치·열목어·어름치는 보호종이에요. 강원도 차가운 계곡에서 잡았다면 특히 주의하세요.', 'Rhynchocypris semotilus, Phoxinus phoxinus, lenok (Brachymystax) and Hemibarbus mylodon are protected. Take extra care in cold mountain streams.', 'ボドゥルガジ、ヨンジュンモチ、コクチマス、オルムチは保護種です。冷たい渓流では特に注意してください。') },
        { k: 'gudgeon', rep: 'kr_gudgeon', name: () => L('돌고기·몰개·쉬리류', 'Gudgeons, shiners & shiri', 'ムギツク・モロコ類'), hint: () => L('작고 몸 옆에 줄무늬나 띠가 있음', 'small, with a stripe or band along the side', '小型で体側に縦帯がある'),
          ids: ['kr_gudgeon', 'kr_false_dace', 'kr_shiri', 'kr_squalidus', 'kr_slender_gudgeon', 'kr_striped_gudgeon', 'kr_dwarf_minnow', 'kr_sarcocheilichthys', 'kr_rainbow_gudgeon'],
          warn: () => L('감돌고기(멸종위기 I급)와 가는돌고기(II급)는 돌고기와 아주 비슷해요. 지느러미에 검은 띠가 있거나 몸이 유난히 가늘면 놓아주세요.', 'Pseudopungtungia nigra (endangered, class I) and P. tenuicorpa (class II) look very like the striped gudgeon: black bands on the fins or a notably slender body mean release it.', 'カムドルコギ（絶滅危惧I級）とカヌンドルコギ（II級）はムギツクによく似ています。ひれに黒い帯がある、または体が特に細い場合は放してください。') },
        { k: 'sand', rep: 'kr_sand_loach', name: () => L('모래무지·마자류', 'Sand gudgeons', 'カマツカ類'), hint: () => L('바닥에 붙어 지내고 입이 아래로 향함', 'lives on the bottom, mouth points down', '底にいて口が下向き'),
          ids: ['kr_sand_loach', 'kr_false_gudgeon', 'kr_abbottina', 'kr_microphysogobio', 'kr_longfin_gudgeon', 'kr_jeoni_gudgeon', 'kr_longnose_barbel', 'kr_barbel_steed'],
          warn: () => L('꾸구리·돌상어·흰수마자·여울마자·모래주사는 보호종이에요. 여울의 자갈 바닥에서 잡은 작은 모래무지류는 특히 조심하세요.', 'Gobiobotia macrocephala, G. brevibarba, G. naktongensis, Microphysogobio rapidus and M. koreensis are protected: take care with small bottom gudgeons from gravel riffles.', 'クグリ、トルサンオ、フィンスマジャなどは保護種です。瀬の砂利底で採れた小型のカマツカ類は特に注意してください。') },
        { k: 'loach', rep: 'kr_spined_loach', name: () => L('미꾸리·종개류', 'Loaches', 'ドジョウ類'), hint: () => L('길쭉한 몸에 입수염', 'long body with barbels', '細長い体に口ひげ'),
          ids: ['kr_loach', 'kr_muddy_loach', 'kr_eight_barbel_loach', 'kr_mud_minnow', 'kr_oil_shiner', 'kr_spotline_loach', 'kr_spined_loach', 'kr_longbody_loach', 'kr_koreocobitis', 'kr_niwaella'],
          warn: () => L('미호종개·부안종개·좀수수치·얼룩새코미꾸리는 보호종이에요. 종개류는 무늬가 지역마다 달라 구별이 어려우니 잡은 수계를 함께 확인하세요.', 'Cobitis choii, Iksookimia pumila, Kichulchoia brevifasciata and Koreocobitis naktongensis are protected. Spined loaches differ by river system, so check where it was caught.', 'ミホジョンゲ、プアンジョンゲなどは保護種です。シマドジョウ類は水系ごとに模様が違うので、採集した水系も確認してください。') },
        { k: 'goby', rep: 'kr_goby', name: () => L('망둑·동사리류', 'Gobies & sleepers', 'ハゼ・ドンコ類'), hint: () => L('머리가 크고 바닥이나 돌에 붙음', 'big head, sits on the bottom or on stones', '頭が大きく底や石に付く'),
          ids: ['kr_goby', 'kr_goby_rhinogobius', 'kr_dark_goby', 'kr_floating_goby', 'kr_dark_sleeper', 'kr_spotted_sleeper'],
          warn: () => L('남방동사리(거제도, 멸종위기 I급)와 한둑중개·둑중개류는 보호 대상이에요.', 'Odontobutis obscura (Geoje island, endangered class I) and the freshwater sculpins (Cottus) are protected.', 'ナンバンドンサリ（巨済島、絶滅危惧I級）とカジカ類は保護対象です。') },
        { k: 'cat', rep: 'kr_yellowhead_catfish', name: () => L('메기·동자개·퉁가리류', 'Catfishes', 'ナマズ・ギギ類'), hint: () => L('비늘이 없고 수염이 길다', 'no scales, long barbels', 'うろこがなく、ひげが長い'),
          ids: ['kr_catfish', 'kr_yellowhead_catfish', 'kr_korean_bullhead', 'kr_torrent_catfish', 'kr_south_torrent_catfish'],
          warn: () => L('꼬치동자개와 퉁사리는 멸종위기 I급이에요. 동자개·퉁가리류는 가슴지느러미 가시에 찔리면 매우 아프니 맨손으로 잡지 마세요.', 'Pseudobagrus brevicorpus and Liobagrus obesus are endangered (class I). The pectoral spines of these catfishes sting badly: do not hold them bare-handed.', 'コチドンジャゲとトゥンサリは絶滅危惧I級です。ギギ・アカザ類は胸びれのとげに刺されるととても痛いので、素手でつかまないでください。') },
        { k: 'pred', rep: 'kr_mandarin', name: () => L('꺽지·쏘가리·가물치·기타', 'Perch-like predators & others', 'コウライケツギョ類・その他'), hint: () => L('큰 입의 육식어, 또는 송사리·버들붕어', 'big-mouthed predators, or medaka and paradise fish', '大きな口の肉食魚、またはメダカ・チョウセンブナ'),
          ids: ['kr_mandarin', 'kr_ssogari', 'kr_snakehead', 'kr_paradise_fish', 'kr_medaka'],
          warn: () => L('꺽저기는 보호종이에요(꺽지보다 작고 아가미뚜껑에 청록색 점). 큰입배스·블루길은 생태계교란 생물이라 살아 있는 채로 옮기거나 다시 놓아주면 안 돼요.', 'Coreoperca kawamebari is protected (smaller than the Korean perch, a blue-green spot on the gill cover). Largemouth bass and bluegill are designated invasive species: they must not be carried alive or released again.', 'コッチョギは保護種です（コクチより小さく、えらぶたに青緑の点）。オオクチバスとブルーギルは生態系かく乱生物で、生きたまま運んだり再放流したりしてはいけません。') }
      ];
      // [telling point ko, en, ja, endemic to Korea?]
      const FIND_KEY = {
        kr_bitterling: ['5cm 안팎의 가장 작은 납자루류. 꼬리자루에 청색 세로줄, 수컷은 꼬리·뒷지느러미가 주황색', 'The smallest, about 5 cm. Blue line on the tail stalk; males have orange tail and anal fins', '5cmほどの最小種。尾柄に青い縦線、オスは尾・しりびれが橙色', 1],
        kr_korean_bitterling: ['어깨에 뚜렷한 점이 없고 등지느러미 앞쪽에 검은 점. 수컷은 뒷지느러미 가장자리가 검고 그 안쪽이 붉음', 'No clear shoulder spot, a dark spot at the front of the dorsal fin. Male anal fin edged black with red inside', '肩に明瞭な斑がなく、背びれ前部に黒点。オスはしりびれの縁が黒く内側が赤い', 0],
        kr_rosy_bitterling: ['배지느러미 앞가장자리에 흰 줄. 체고가 높고 꼬리자루에 청록색 줄', 'White leading edge on the pelvic fins. Deep body, blue-green line on the tail stalk', '腹びれ前縁に白い線。体高が高く、尾柄に青緑の線', 0],
        kr_lanceolate_bitterling: ['입수염 1쌍이 뚜렷하고 몸이 길쭉한 편. 수컷은 등·뒷지느러미 가장자리가 붉음', 'One clear pair of barbels and a rather long body. Male dorsal and anal fins edged red', '口ひげ1対が明瞭で体はやや細長い。オスは背・しりびれの縁が赤い', 0],
        kr_striped_shiner: ['몸 옆에 청록색 세로줄이 여러 줄. 뒷지느러미에 흰색·검은색 줄무늬', 'Several blue-green lines along the side. White and dark bands on the anal fin', '体側に青緑の縦線が数本。しりびれに白と黒の帯', 1],
        kr_sword_bitterling: ['체고가 낮고 길쭉하며 전체가 어두운 갈색. 등·뒷지느러미 가장자리에 넓은 노란(주황) 띠', 'Low, long body, dark brown overall. Broad yellow-orange margin on the dorsal and anal fins', '体高が低く細長い、全体に暗褐色。背・しりびれの縁に幅広い黄橙色の帯', 1],
        kr_nakdong_bitterling: ['칼납자루와 비슷하나 낙동강 수계에 살고 지느러미 띠가 더 좁음', 'Like the sword bitterling but of the Nakdong river system, with narrower fin margins', 'カルナプチャルに似るが洛東江水系に分布し、ひれの帯が狭い', 1],
        kr_rhombic_bitterling: ['체고가 매우 높은 마름모꼴. 어깨에 청록색 점, 입수염이 아주 짧음', 'Very deep, diamond-shaped. Blue-green shoulder spot, very short barbels', '体高がとても高いひし形。肩に青緑の斑、口ひげはごく短い', 0],
        kr_big_bitterling: ['납자루류 중 가장 큼(10cm 이상). 등지느러미가 길고 어깨에 푸른 점', 'The largest bitterling (over 10 cm). Long dorsal fin, bluish shoulder spot', 'タナゴ類で最大（10cm以上）。背びれが長く、肩に青い斑', 0],
        kr_spiny_bitterling: ['등·뒷지느러미 앞쪽 가시가 단단함. 은백색 몸에 꼬리자루의 푸른 줄', 'Stiff spines at the front of the dorsal and anal fins. Silvery body, blue line on the tail stalk', '背・しりびれ前部のとげが硬い。銀白色の体、尾柄に青い線', 1],
        kr_crucian: ['입수염이 없음(잉어는 2쌍). 등지느러미가 길고 체색은 황갈색~은회색', 'No barbels (a carp has two pairs). Long dorsal fin, yellow-brown to silver-grey', '口ひげがない（コイは2対）。背びれが長く、体色は黄褐色〜銀灰色', 0],
        kr_pale_chub: ['몸 옆에 푸른 가로띠 10여 개. 수컷은 뒷지느러미가 매우 길고 혼인색이 화려', 'About ten bluish vertical bars on the side. Males have a very long anal fin and bright breeding colours', '体側に青い横帯が10本ほど。オスはしりびれがとても長く、婚姻色が鮮やか', 0],
        kr_dark_chub: ['몸 옆에 굵은 검은 세로띠 하나. 눈이 크고 눈 위쪽에 붉은 반점이 있음', 'One broad dark stripe along the side. Large eye with a red patch on its upper part', '体側に太い黒い縦帯が1本。目が大きく、目の上部に赤い斑がある', 0],
        kr_korean_chub: ['갈겨니와 비슷하나 눈에 붉은 반점이 없고, 수컷 배가 노란~주황색', 'Like the dark chub but with no red patch in the eye; male belly yellow to orange', 'カルギョニに似るが目に赤い斑がなく、オスの腹が黄〜橙色', 1],
        kr_opsariichthys: ['입이 크고 턱이 갈고리처럼 굽음(ㅅ자 모양). 20cm 이상 자라는 육식성', 'Large mouth with hooked, notched jaws. A predator growing over 20 cm', '口が大きく、あごが鉤状に曲がる。20cm以上になる肉食性', 0],
        kr_dace: ['비늘이 아주 잘고 몸이 황갈색. 등과 옆에 작은 검은 점이 흩어짐', 'Very fine scales, yellow-brown body, small dark specks scattered on the back and sides', 'うろこがとても細かく体は黄褐色。背と体側に小さな黒点が散る', 0],
        kr_amur_minnow: ['버들치와 비슷하나 꼬리자루가 굵고 몸 옆의 어두운 세로띠가 더 뚜렷', 'Like the Chinese minnow but with a thicker tail stalk and a clearer dark side stripe', 'ボドゥルチに似るが尾柄が太く、体側の暗い縦帯がより明瞭', 0],
        kr_kumgang_minnow: ['몸 옆에 주황색 세로띠 두 줄. 등지느러미 앞에 검은 점, 차가운 계곡 상류에 삶', 'Two orange stripes along the side. Dark spot at the front of the dorsal fin; lives in cold headwaters', '体側に橙色の縦帯が2本。背びれ前部に黒点、冷たい源流域にすむ', 1],
        kr_gudgeon: ['주둥이 끝에서 꼬리까지 굵은 검은 세로띠. 입이 작고 주둥이가 돼지코처럼 뾰족', 'A broad black stripe from snout to tail. Small mouth on a pointed, pig-like snout', '吻端から尾まで太い黒い縦帯。口が小さく、吻がとがる', 0],
        kr_false_dace: ['입이 작고 위를 향함. 비늘마다 가장자리가 어두워 그물무늬처럼 보임', 'Small upturned mouth. Each scale dark-edged, giving a net-like look', '口が小さく上向き。うろこの縁が暗く、網目模様に見える', 0],
        kr_shiri: ['몸 옆에 주황·보라·검정 띠가 나란히. 꼬리·등지느러미에 검은 줄무늬, 여울에 삶', 'Orange, violet and black bands side by side. Black bars on the tail and dorsal fins; lives in riffles', '体側に橙・紫・黒の帯が並ぶ。尾・背びれに黒い縞、瀬にすむ', 1],
        kr_squalidus: ['은빛 몸에 옆줄을 따라 작은 검은 점이 줄지어 있음. 입수염 1쌍이 짧음', 'Silvery, with small dark dots in a row along the lateral line. One short pair of barbels', '銀色の体、側線に沿って小さな黒点が並ぶ。口ひげ1対が短い', 0],
        kr_slender_gudgeon: ['몰개보다 몸이 가늘고 길며 입수염이 더 김(눈 지름 정도)', 'Slimmer and longer than the shiner gudgeon, with longer barbels (about the eye width)', 'モルゲより細長く、口ひげが長い（目の直径ほど）', 1],
        kr_striped_gudgeon: ['몸 옆 가운데에 뚜렷한 검은 세로줄 하나, 그 위아래로 가는 줄', 'One clear dark stripe along the middle of the side, with fine lines above and below', '体側中央に明瞭な黒い縦線が1本、その上下に細い線', 0],
        kr_dwarf_minnow: ['5cm 안팎으로 작고 입수염이 없음. 옆줄이 몸 앞쪽에만 있음', 'About 5 cm, no barbels. The lateral line runs only on the front of the body', '5cmほどで口ひげがない。側線は体の前半だけ', 0],
        kr_sarcocheilichthys: ['등지느러미에 굵은 검은 띠. 몸 옆에 불규칙한 검은 무늬, 아가미 뒤가 주황색', 'A broad black band on the dorsal fin. Irregular dark blotches on the side, orange behind the gill', '背びれに太い黒い帯。体側に不規則な黒斑、えらの後ろが橙色', 1],
        kr_rainbow_gudgeon: ['참중고기와 비슷하나 등지느러미 띠가 흐리고 몸이 더 통통함', 'Like the Korean oily shinner but with a fainter dorsal band and a stouter body', 'チャムジュンゴギに似るが背びれの帯が薄く、体がより太い', 0],
        kr_sand_loach: ['주둥이가 길고 뾰족함. 몸 옆에 검은 점 6~7개가 줄지어 있고 모래 속으로 파고듦', 'Long pointed snout. Six or seven dark blotches in a row on the side; dives into sand', '吻が長くとがる。体側に黒斑が6〜7個並び、砂に潜る', 0],
        kr_false_gudgeon: ['모래무지보다 주둥이가 짧고 뭉툭함. 등·꼬리지느러미에 작은 점 줄무늬', 'Shorter, blunter snout than the sand gudgeon. Rows of small dots on the dorsal and tail fins', 'モレムジより吻が短く丸い。背・尾びれに小点の列', 0],
        kr_abbottina: ['6~8cm로 작고 통통함. 버들매치와 비슷하나 주둥이가 더 짧고 등이 솟음', '6–8 cm, small and stout. Like the false gudgeon but with a shorter snout and a humped back', '6〜8cmで小さく太い。ボドゥルメチに似るが吻がより短く背が盛り上がる', 1],
        kr_microphysogobio: ['입술에 돌기가 발달. 몸 옆에 검은 점이 줄지어 있고 여울의 자갈 위에 붙어 있음', 'Papillae on the lips. A row of dark spots on the side; clings to gravel in riffles', '唇に突起が発達。体側に黒点が並び、瀬の砂利に付いている', 1],
        kr_longfin_gudgeon: ['등지느러미가 크고 가장자리가 둥글게 넓음. 수컷은 혼인색 때 등지느러미가 붉어짐', 'Large dorsal fin with a broad rounded edge, turning red in breeding males', '背びれが大きく、縁が丸く広い。オスは婚姻色で背びれが赤くなる', 1],
        kr_jeoni_gudgeon: ['은빛 몸에 옆줄 위로 검은 점줄. 돌마자보다 몸이 길고 주둥이가 둥금', 'Silvery with a row of dark dots above the lateral line. Longer than Microphysogobio, with a rounded snout', '銀色の体、側線の上に黒点列。トルマジャより細長く吻が丸い', 1],
        kr_longnose_barbel: ['주둥이가 매우 길고 입수염 1쌍. 몸 옆에 작은 검은 점이 여러 줄로 흩어짐', 'Very long snout, one pair of barbels. Small dark dots in several rows on the side', '吻がとても長く口ひげ1対。体側に小さな黒点が数列に散る', 0],
        kr_barbel_steed: ['참마자와 비슷하나 몸에 점이 거의 없고(유어는 큰 점 한 줄) 입술이 두꺼움', 'Like the long-nosed barbel but nearly unspotted (young have one row of large blotches) with thick lips', 'チャムマジャに似るが斑点がほとんどなく（幼魚は大きな斑が1列）、唇が厚い', 0],
        kr_loach: ['입수염 5쌍, 몸이 원통형. 꼬리지느러미 기부 위쪽에 작은 검은 점', 'Five pairs of barbels, round body. A small dark spot at the top of the tail base', '口ひげ5対、体は円筒形。尾びれ基部の上に小さな黒点', 0],
        kr_muddy_loach: ['미꾸리보다 옆으로 납작하고 수염이 더 김. 꼬리자루 위아래가 얇게 솟음', 'Flatter-sided than the pond loach, with longer barbels. Thin keels above and below the tail stalk', 'ミクリより側扁し、ひげが長い。尾柄の上下が薄く張り出す', 0],
        kr_eight_barbel_loach: ['5~6cm로 작고 입수염 4쌍. 몸 옆에 어두운 세로띠, 물풀 많은 얕은 곳에 삶', '5–6 cm, four pairs of barbels. Dark stripe along the side; lives in weedy shallows', '5〜6cmで口ひげ4対。体側に暗い縦帯、水草の多い浅場にすむ', 0],
        kr_mud_minnow: ['몸이 원통형이고 구름무늬 반점. 꼬리지느러미 끝이 거의 직선, 차가운 물에 삶', 'Round body with cloudy mottling. Nearly straight-edged tail; lives in cold water', '体は円筒形で雲状斑。尾びれの後縁がほぼ直線、冷たい水にすむ', 0],
        kr_oil_shiner: ['몸 옆에 긴 세로줄 무늬(점이 이어진 줄). 눈 아래에 작은 가시', 'Long stripes along the side (dots joined into lines). A small spine under the eye', '体側に長い縦線（点がつながった線）。目の下に小さなとげ', 0],
        kr_spotline_loach: ['몸 옆에 둥근 점이 한 줄로 늘어섬. 그 위로 가는 점줄', 'Round spots in a single row along the side, with a finer row of dots above', '体側に丸い斑が1列に並ぶ。その上に細かい点列', 0],
        kr_spined_loach: ['몸 옆에 세로로 긴 가로무늬(역삼각형)가 10여 개. 한강·금강 수계', 'About ten tall bar-like marks (inverted triangles) on the side. Han and Geum river systems', '体側に縦長の横斑（逆三角形）が10個ほど。漢江・錦江水系', 1],
        kr_longbody_loach: ['참종개보다 크고(15cm 이상) 가로무늬가 더 굵음. 첫 무늬가 특히 진함', 'Larger than the Korean spined loach (over 15 cm) with thicker bars; the first one is darkest', 'チャムジョンゲより大きく（15cm以上）、横斑が太い。最初の斑が特に濃い', 1],
        kr_koreocobitis: ['주둥이가 붉은빛을 띠고 몸에 구름무늬. 15cm 이상 자라며 큰 돌 밑에 삶', 'Reddish snout and cloudy mottling. Grows over 15 cm; lives under large stones', '吻が赤みを帯び、体に雲状斑。15cm以上になり、大きな石の下にすむ', 1],
        kr_niwaella: ['노란 바탕에 검은 가로띠가 촘촘함. 몸이 가늘고 길며 여울의 자갈 틈에 삶', 'Close-set black bars on yellow. Thin and long; lives among gravel in riffles', '黄色地に黒い横帯が密に並ぶ。細長く、瀬の砂利のすき間にすむ', 1],
        kr_goby: ['빨판 모양 배지느러미. 뺨에 붉은 갈색 줄무늬(V자), 5~8cm', 'Pelvic fins form a sucker. Red-brown lines (a V) on the cheek; 5–8 cm', '吸盤状の腹びれ。ほおに赤褐色の線（V字）、5〜8cm', 0],
        kr_goby_rhinogobius: ['밀어와 비슷하나 뺨에 줄무늬 대신 작은 점. 몸 옆에 어두운 반점이 줄지어 있음', 'Like the common freshwater goby, but small dots instead of lines on the cheek; dark blotches in a row', 'ミロに似るが、ほおは線でなく小点。体側に暗斑が並ぶ', 0],
        kr_dark_goby: ['전체가 검은 편이고 첫째 등지느러미가 길게 뻗음. 하류·기수역에 많음', 'Dark overall, with a long first dorsal fin. Common in lower reaches and brackish water', '全体に黒っぽく、第一背びれが長く伸びる。下流・汽水域に多い', 0],
        kr_floating_goby: ['머리가 크고 납작하며 입이 큼. 몸 옆에 굵은 갈색 가로띠', 'Large flat head and big mouth. Broad brown bars on the side', '頭が大きく平たく、口が大きい。体側に太い褐色の横帯', 0],
        kr_dark_sleeper: ['배지느러미가 빨판이 아니라 둘로 갈라짐. 몸에 굵은 검은 띠 3개', 'Pelvic fins separate, not a sucker. Three broad dark saddles on the body', '腹びれは吸盤でなく左右に分かれる。体に太い黒い帯が3本', 1],
        kr_spotted_sleeper: ['동사리와 비슷하나 몸 옆 무늬가 구름처럼 얼룩지고 가슴지느러미 기부에 점', 'Like the dark sleeper but with cloudy blotches on the side and a spot at the pectoral base', 'ドンサリに似るが体側の模様が雲状で、胸びれ基部に斑点', 1],
        kr_catfish: ['입수염 2쌍(어릴 때 3쌍), 등지느러미가 아주 작음. 뒷지느러미가 꼬리까지 이어짐', 'Two pairs of barbels (three when young), a tiny dorsal fin. The anal fin runs to the tail', '口ひげ2対（幼魚は3対）、背びれがとても小さい。しりびれが尾まで続く', 0],
        kr_yellowhead_catfish: ['노란 바탕에 검은 큰 무늬. 수염 4쌍, 잡으면 "빠각빠각" 소리를 냄', 'Large dark blotches on yellow. Four pairs of barbels; makes a creaking sound when caught', '黄色地に大きな黒斑。ひげ4対、つかむと「ギギ」と音を出す', 0],
        kr_korean_bullhead: ['동자개보다 몸이 가늘고 길며 전체가 어두운 갈색으로 무늬가 흐림', 'Slimmer and longer than the yellow catfish, dark brown overall with faint markings', 'トンジャゲより細長く、全体に暗褐色で模様が薄い', 1],
        kr_torrent_catfish: ['10cm 안팎, 황갈색 몸에 무늬 없음. 위턱과 아래턱 길이가 같음, 한강·금강 수계', 'About 10 cm, plain yellow-brown. Upper and lower jaws equal; Han and Geum river systems', '10cmほど、黄褐色で無地。上あごと下あごが同じ長さ、漢江・錦江水系', 1],
        kr_south_torrent_catfish: ['퉁가리와 비슷하나 위턱이 아래턱보다 김. 남부(섬진강·낙동강) 수계', 'Like the torrent catfish but the upper jaw is longer. Southern rivers (Seomjin, Nakdong)', 'トゥンガリに似るが上あごが下あごより長い。南部（蟾津江・洛東江）水系', 1],
        kr_mandarin: ['아가미뚜껑에 청록색 눈 모양 점. 몸에 어두운 가로띠, 15~20cm', 'A blue-green eye-like spot on the gill cover. Dark bars on the body; 15–20 cm', 'えらぶたに青緑の眼状斑。体に暗い横帯、15〜20cm', 1],
        kr_ssogari: ['노란 바탕에 표범 같은 검은 무늬. 주둥이가 뾰족하고 30cm 이상 자람', 'Leopard-like black markings on yellow. Pointed snout; grows over 30 cm', '黄色地にヒョウ柄の黒斑。吻がとがり、30cm以上になる', 0],
        kr_snakehead: ['뱀 같은 머리와 긴 등·뒷지느러미. 몸 옆에 큰 검은 무늬가 두 줄', 'Snake-like head, long dorsal and anal fins. Two rows of large dark blotches', 'ヘビのような頭、長い背・しりびれ。体側に大きな黒斑が2列', 0],
        kr_paradise_fish: ['아가미뚜껑에 청록색 점. 수컷은 등·뒷지느러미가 길게 뻗음, 논 수로와 연못에 삶', 'Blue-green spot on the gill cover. Males have long trailing dorsal and anal fins; lives in ditches and ponds', 'えらぶたに青緑の斑。オスは背・しりびれが長く伸びる、用水路や池にすむ', 0],
        kr_medaka: ['3~4cm, 눈이 크고 위쪽에 붙음. 등지느러미가 몸 뒤쪽에 있고 수면 가까이 헤엄', '3–4 cm, large eyes set high. Dorsal fin far back; swims just under the surface', '3〜4cm、目が大きく上寄り。背びれが体の後方にあり、水面近くを泳ぐ', 0]
      };
      const findState = { group: null, url: null };
      function renderFind() {
        const body = document.getElementById('findBody'); if (!body) return;
        document.getElementById('findTitle').textContent = L('🎣 채집한 물고기 찾기', '🎣 Which fish did I catch?', '🎣 採集した魚をさがす');
        const g = FIND_GROUPS.find(x => x.k === findState.group);
        const nameOf = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {});
        const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
        body.innerHTML = `
          <div class="find-note">${L('한국 토종 민물고기 61종 가운데 후보를 좁혀, 내 사진과 그림·구별 포인트를 나란히 비교해요. 자동 판별이 아니라 비교 도우미예요. 사진은 이 기기 밖으로 보내지 않아요.', 'Narrow down among 61 Korean native freshwater fishes and compare your photo with the drawings and telling points. This is a comparison aid, not automatic identification. Your photo never leaves this device.', '韓国の在来淡水魚61種から候補をしぼり、自分の写真と絵・見分けポイントを並べて比べます。自動判定ではなく比較の手助けです。写真はこの端末の外へ送りません。')}</div>
          <div class="find-photo ${findState.url ? 'has' : ''}">${findState.url ? `<img id="findImg" src="${findState.url}" alt="">` : ''}
            <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 내 사진 올리기 (선택)', '📷 Add my photo (optional)', '📷 写真を選ぶ（任意）')}<input id="findFile" type="file" accept="image/*" hidden></label></div>
          <b>${L('1. 어떤 모양에 가까운가요?', '1. Which shape is it closest to?', '1. どの形に近いですか？')}</b>
          <div class="find-groups">${FIND_GROUPS.map(x => `<button type="button" class="find-group ${x.k === findState.group ? 'on' : ''}" data-find-group="${x.k}"><canvas width="204" height="132" data-thumb-kind="fish" data-thumb-id="${x.rep}" aria-hidden="true"></canvas><span>${x.name()}</span><small>${x.hint()}</small></button>`).join('')}</div>
          ${g ? `<b id="findListHead">${L(`2. ${g.name()} 후보 ${g.ids.length}종`, `2. ${g.name()}: ${g.ids.length} candidates`, `2. ${g.name()} の候補 ${g.ids.length}種`)}</b>
            <div class="find-warn">⚠️ ${g.warn()}</div>
            <div class="find-list">${g.ids.map(id => { const k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || '';
              return `<div class="find-card" data-find-id="${id}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''}
                <div class="fc-key">${k[li] || ''}</div><div class="fc-meta"><span>${L('다 자라면', 'Adult', '成魚')} ${sp.sizeCm || '?'}cm</span><a href="https://www.naturing.net/search?q=${encodeURIComponent(ko.replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, ''))}" target="_blank" rel="noopener noreferrer">${L('네이처링에서 실제 사진 보기 ↗', 'Real photos on Naturing ↗', 'ネイチャリングで実物写真を見る ↗')}</a></div></div></div>`; }).join('')}</div>
            <div class="find-note">${L('보호종 여부는 환경부 멸종위기 야생생물 목록이 기준이며 바뀔 수 있어요. 확실하지 않은 물고기는 잡은 자리에서 바로 놓아주세요.', 'Protected status follows the Ministry of Environment list of endangered wildlife and can change. If you are not sure, release the fish where you caught it.', '保護種かどうかは環境部の絶滅危惧野生生物リストが基準で、変わることがあります。確信が持てない魚は採った場所ですぐ放してください。')}</div>` : ''}
          <div class="photo-actions"><button type="button" class="btn btn-sm" data-find-close="1">${L('닫기', 'Close', '閉じる')}</button></div>`;
        drawAllThumbnails(body);
      }
      function initFind() {
        const m = document.getElementById('findModal'); if (!m) return;
        document.addEventListener('click', (e) => { if (e.target.closest('[data-find-open]')) { window.sjTrack?.('find_open'); renderFind(); m.classList.add('open'); } });
        m.addEventListener('click', (e) => {
          const gb = e.target.closest('[data-find-group]');
          if (gb) { findState.group = gb.dataset.findGroup; window.sjTrack?.('find_group', { group: findState.group }); renderFind(); const h = document.getElementById('findListHead'); if (h) h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
          if (e.target.closest('[data-find-close]') || e.target === m) m.classList.remove('open');
        });
        m.addEventListener('change', (e) => { if (e.target.id !== 'findFile') return; const f = e.target.files && e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
          if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); renderFind(); });
      }
      // ---- 📒 care notebook for the visitor's REAL tank""")
rep("if (first) initCare(); else renderCare(); }", "if (first) { initCare(); initFind(); } else { renderCare(); if (document.getElementById('findModal').classList.contains('open')) renderFind(); }\n          document.getElementById('txtHomeFind').textContent = L('🎣 탐어에서 잡은 물고기, 무슨 종일까?', '🎣 Caught a native fish? Find out which', '🎣 ガサガサで採った魚、何の種類？'); document.getElementById('txtHomeFindGo').textContent = L('찾기 ›', 'Find ›', 'さがす ›'); }")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
