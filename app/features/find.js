// app/features/find.js — Sujoda native fish finder & on-device photo analyzer
(function (SJ) {
  'use strict';
  const { state, L, loc, SPECIES, showToast } = SJ;

  // ---- 🎣 "which fish did I catch?": the visitor's photo beside the candidates of a group, with the points that tell them apart.
  // The photo never leaves the device. Protected look-alikes and invasive species are named for each group.
  const FIND_GROUPS = [
    { k: 'bitter', rep: 'kr_lanceolate_bitterling', name: () => L('납자루·붕어류', 'Bitterlings & crucian', 'タナゴ・フナ類'), hint: () => L('옆으로 납작하고 체고가 높음', 'flat-sided, deep body', '側扁して体高が高い'),
      ids: ['kr_bitterling', 'kr_korean_bitterling', 'kr_rosy_bitterling', 'kr_lanceolate_bitterling', 'kr_striped_shiner', 'kr_sword_bitterling', 'kr_nakdong_bitterling', 'kr_rhombic_bitterling', 'kr_big_bitterling', 'kr_spiny_bitterling', 'kr_crucian'],
      warn: () => L('묵납자루·임실납자루·큰줄납자루·한강납줄개는 멸종위기 보호종이에요. 납자루류는 서로 매우 비슷하니 확실하지 않으면 그 자리에서 놓아주세요.', 'Several bitterlings (Acheilognathus signifer, A. somjinensis, A. majusculus, Rhodeus pseudosericeus) are protected endangered species. Bitterlings look very alike: if unsure, release it where you caught it.', 'ムクナプチャルなど数種のタナゴ類は絶滅危惧の保護種です。タナゴ類は互いによく似ているので、確信がなければその場で放してください。') },
    { k: 'chub', rep: 'kr_pale_chub', name: () => L('피라미·갈겨니·버들치류', 'Chubs & minnows', 'オイカワ・カワムツ類'), hint: () => L('날씬한 은빛 몸, 물 중층을 빠르게 헤엄', 'slim silvery body, fast mid-water swimmer', '細身の銀色、中層を速く泳ぐ'),
      ids: ['kr_pale_chub', 'kr_dark_chub', 'kr_korean_chub', 'kr_opsariichthys', 'kr_dace', 'kr_amur_minnow', 'kr_kumgang_minnow'],
      warn: () => L('버들가지·연준모치·열목어·어름치는 보호종이에요. 강원도 차가운 계곡에서 잡았다면 특히 주의하세요.', 'Rhynchocypris semotilus, Phoxinus phoxinus, lenok (Brachymystax) and Hemibarbus mylodon are protected. Take extra care in cold mountain streams.', 'ボドゥルガジ、ヨンジュンモチ、コクチマス、オルムチは保護種です。冷たい渓流では特に注意してください。') },
    { k: 'gudgeon', rep: 'kr_gudgeon', name: () => L('돌고기·몰개·쉬리류', 'Gudgeons, shiners & shiri', 'ムギツク・モロコ類'), hint: () => L('작고 몸 옆에 줄무늬나 띠가 있음', 'small, with a stripe or band along the side', '小型で体側に縦帯がある'),
      ids: ['kr_gudgeon', 'kr_false_dace', 'kr_shiri', 'kr_true_shiri', 'kr_squalidus', 'kr_true_squalidus', 'kr_slender_gudgeon', 'kr_striped_gudgeon', 'kr_dwarf_minnow', 'kr_sarcocheilichthys', 'kr_rainbow_gudgeon'],
      warn: () => L('감돌고기(멸종위기 I급)와 가는돌고기(II급)는 돌고기와 아주 비슷해요. 지느러미에 검은 띠가 있거나 몸이 유난히 가늘면 놓아주세요.', 'Pseudopungtungia nigra (endangered, class I) and P. tenuicorpa (class II) look very like the striped gudgeon: black bands on the fins or a notably slender body mean release it.', 'カムドルコギ（絶滅危惧I級）とカヌンドルコギ（II級）はムギツクによく似ています。ひれに黒い帯がある、または体が特に細い場合は放してください。') },
    { k: 'sand', rep: 'kr_sand_loach', name: () => L('모래무지·마자류', 'Sand gudgeons', 'カマツカ類'), hint: () => L('바닥에 붙어 지내고 입이 아래로 향함', 'lives on the bottom, mouth points down', '底にいて口が下向き'),
      ids: ['kr_sand_loach', 'kr_false_gudgeon', 'kr_abbottina', 'kr_microphysogobio', 'kr_longfin_gudgeon', 'kr_jeoni_gudgeon', 'kr_longnose_barbel', 'kr_barbel_steed'],
      warn: () => L('꾸구리·돌상어·흰수마자·여울마자·모래주사는 보호종이에요. 여울의 자갈 바닥에서 잡은 작은 모래무지류는 특히 조심하세요.', 'Gobiobotia macrocephala, G. brevibarba, G. naktongensis, Microphysogobio rapidus and M. koreensis are protected: take care with small bottom gudgeons from gravel riffles.', 'クグリ、トルサンオ、フィンスマジャなどは保護種です。瀬の砂利底で採れた小型のカマツカ類は特に注意してください。') },
    { k: 'loach', rep: 'kr_spined_loach', name: () => L('미꾸리·종개류', 'Loaches', 'ドジョウ類'), hint: () => L('길쭉한 몸에 입수염', 'long body with barbels', '細長い体に口ひげ'),
      ids: ['kr_loach', 'kr_muddy_loach', 'kr_eight_barbel_loach', 'kr_mud_minnow', 'kr_oil_shiner', 'kr_spotline_loach', 'kr_spined_loach', 'kr_south_loach', 'kr_longbody_loach', 'kr_koreocobitis', 'kr_niwaella'],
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
    kr_lanceolate_bitterling: ['입수염 1쌍이 뚜렷하고 몸이 길쭉한 편. 수컷은 등·뒷지느러미 가장자리가 붉음. 물살이 있는 얕은 자갈 바닥에 삶', 'One clear pair of barbels and a rather long body. Male dorsal and anal fins edged red. Lives over shallow gravel with some current', '口ひげ1対が明瞭で体はやや細長い。オスは背・しりびれの縁が赤い。流れのある浅い砂利底にすむ', 0],
    kr_striped_shiner: ['몸 옆에 청록색 세로줄이 여러 줄. 뒷지느러미에 흰색·검은색 줄무늬', 'Several blue-green lines along the side. White and dark bands on the anal fin', '体側に青緑の縦線が数本。しりびれに白と黒の帯', 1],
    kr_sword_bitterling: ['체고가 낮고 길쭉하며 전체가 어두운 갈색. 등·뒷지느러미 가장자리에 넓은 노란(주황) 띠', 'Low, long body, dark brown overall. Broad yellow-orange margin on the dorsal and anal fins', '体高が低く細長い、全体に暗褐色。背・しりびれの縁に幅広い黄橙色の帯', 1],
    kr_nakdong_bitterling: ['낙동강 수계에만 삶. 몸이 갈색빛이고, 수컷 뒷지느러미 끝의 검은 테두리가 칼납자루보다 넓어 지느러미 중간까지 이어짐', 'Found only in the Nakdong river system. Brownish body; the black edge of the male\'s anal fin is wider than in the sword bitterling, running back to the middle of the fin', '洛東江水系だけにすむ。体は褐色がかり、雄のしりびれ先端の黒い縁がカルナプチャルより広く、ひれの中ほどまで続く', 1],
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
    kr_kumgang_minnow: ['몸 옆에 주황색 세로띠 두 줄(산란기 수컷에서 뚜렷). 등지느러미 앞에 검은 점, 차가운 계곡 상류에 삶', 'Two orange stripes along the side (clearest in breeding males). Dark spot at the front of the dorsal fin; lives in cold headwaters', '体側に橙色の縦帯が2本（繁殖期のオスで明瞭）。背びれ前部に黒点、冷たい源流域にすむ', 1],
    kr_gudgeon: ['주둥이 끝에서 꼬리까지 굵은 검은 세로띠. 입이 작고 주둥이가 돼지코처럼 뾰족', 'A broad black stripe from snout to tail. Small mouth on a pointed, pig-like snout', '吻端から尾まで太い黒い縦帯。口が小さく、吻がとがる', 0],
    kr_false_dace: ['입이 작고 위를 향함. 비늘마다 가장자리가 어두워 그물무늬처럼 보임', 'Small upturned mouth. Each scale dark-edged, giving a net-like look', '口が小さく上向き。うろこの縁が暗く、網目模様に見える', 0],
    kr_shiri: ['몸 옆에 주황·보라·검정 띠가 나란히. 꼬리·등지느러미에 검은 줄무늬, 여울에 삶', 'Orange, violet and black bands side by side. Black bars on the tail and dorsal fins; lives in riffles', '体側に橙・紫・黒の帯が並ぶ。尾・背びれに黒い縞、瀬にすむ', 1],
    kr_true_shiri: ['쉬리와 매우 비슷하나 낙동강·섬진강 수계에 삶. 꼬리지느러미의 검은 띠가 굵고 적으며(쉬리는 가는 띠가 여러 줄), 등·뒷지느러미 띠는 더 가늘다', 'Very like the shiri, but of the Nakdong and Seomjin rivers. The black bands on the tail are few and thick (the shiri has many thin ones); the bands on the dorsal and anal fins are thinner', 'シリによく似るが洛東江・蟾津江水系にすむ。尾びれの黒い帯は太く本数が少なく（シリは細い帯が多い）、背・しりびれの帯はより細い', 1],
    kr_true_squalidus: ['몰개보다 눈이 크고 입수염이 더 김(눈동자 지름 정도). 옆줄 위쪽의 검은 점줄이 뚜렷', 'Larger eye and longer barbels (about the pupil width) than the shiner gudgeon. A clear row of dark dots above the lateral line', 'モルゲより目が大きく口ひげが長い（瞳の直径ほど）。側線の上の黒点列が明瞭', 1],
    kr_squalidus: ['은빛 몸 가운데에 어두운 세로줄(검은 점 없음). 몸이 짧고 높으며 입수염 1쌍이 눈동자보다 짧음', 'Silvery, with a dark stripe along the middle (no black dots). Short, fairly deep body; one pair of barbels shorter than the pupil', '銀色の体の中央に暗い縦線（黒点なし）。体は短く高め、口ひげ1対は瞳より短い', 0],
    kr_slender_gudgeon: ['몰개보다 몸이 가늘고 길며 입수염이 더 김(눈 지름 정도)', 'Slimmer and longer than the shiner gudgeon, with longer barbels (about the eye width)', 'モルゲより細長く、口ひげが長い（目の直径ほど）', 1],
    kr_striped_gudgeon: ['몸 옆 가운데에 뚜렷한 검은 세로줄 하나, 그 위아래로 가는 줄', 'One clear dark stripe along the middle of the side, with fine lines above and below', '体側中央に明瞭な黒い縦線が1本、その上下に細い線', 0],
    kr_dwarf_minnow: ['5cm 안팎으로 작고 입수염이 없음. 옆줄이 몸 앞쪽에만 있음', 'About 5 cm, no barbels. The lateral line runs only on the front of the body', '5cmほどで口ひげがない。側線は体の前半だけ', 0],
    kr_sarcocheilichthys: ['등지느러미에만 굵은 검은 띠. 몸 옆에 불규칙한 검은 얼룩(어린 것은 넓은 암갈색 세로줄), 아가미 뒤가 주황색', 'A broad black band on the dorsal fin only. Irregular black blotches on the side (a broad dark-brown stripe when young), orange behind the gill', '背びれだけに太い黒い帯。体側に不規則な黒いまだら（幼魚は太い暗褐色の縦帯）、えらの後ろが橙色', 1],
    kr_rainbow_gudgeon: ['참중고기와 비슷하나 등지느러미 띠가 흐리고 몸이 더 통통함', 'Like the Korean oily shiner but with a fainter dorsal band and a stouter body', 'チャムジュンゴギに似るが背びれの帯が薄く、体がより太い', 0],
    kr_sand_loach: ['주둥이가 길고 뾰족함. 몸 옆에 큰 검은 반점 8~9개가 줄지어 있고 모래 속으로 파고듦', 'Long pointed snout. Eight or nine large dark blotches in a row on the side; dives into sand', '吻が長くとがる。体側に大きな黒斑が8〜9個並び、砂に潜る', 0],
    kr_false_gudgeon: ['모래무지보다 주둥이가 짧고 뭉툭함. 등·꼬리지느러미에 작은 점 줄무늬', 'Shorter, blunter snout than the sand gudgeon. Rows of small dots on the dorsal and tail fins', 'モレムジより吻が短く丸い。背・尾びれに小点の列', 0],
    kr_abbottina: ['5~6cm로 작고 통통함. 버들매치와 비슷하나 주둥이가 더 짧고 등이 솟음', '5–6 cm, small and stout. Like the false gudgeon but with a shorter snout and a humped back', '5〜6cmで小さく太い。ボドゥルメチに似るが吻がより短く背が盛り上がる', 1],
    kr_microphysogobio: ['입술에 돌기가 발달. 몸 옆에 검은 점이 줄지어 있고 여울의 자갈 위에 붙어 있음', 'Papillae on the lips. A row of dark spots on the side; clings to gravel in riffles', '唇に突起が発達。体側に黒点が並び、瀬の砂利に付いている', 1],
    kr_longfin_gudgeon: ['등지느러미가 크고 가장자리가 둥글게 넓음. 수컷은 혼인색 때 등지느러미가 붉어짐', 'Large dorsal fin with a broad rounded edge, turning red in breeding males', '背びれが大きく、縁が丸く広い。オスは婚姻色で背びれが赤くなる', 1],
    kr_jeoni_gudgeon: ['은빛 몸에 옆줄 위로 검은 점줄. 돌마자보다 몸이 길고 주둥이가 둥금', 'Silvery with a row of dark dots above the lateral line. Longer than Microphysogobio, with a rounded snout', '銀色の体、側線の上に黒点列。トルマジャより細長く吻が丸い', 1],
    kr_longnose_barbel: ['주둥이가 매우 길고 입수염 1쌍. 몸 옆에 작은 검은 점이 여러 줄로 흩어짐', 'Very long snout, one pair of barbels. Small dark dots in several rows on the side', '吻がとても長く口ひげ1対。体側に小さな黒点が数列に散る', 0],
    kr_barbel_steed: ['참마자와 비슷하나 몸에 점이 거의 없고(유어는 큰 점 한 줄) 입술이 두꺼움', 'Like the long-nosed barbel but nearly unspotted (young have one row of large blotches) with thick lips', 'チャムマジャに似るが斑点がほとんどなく（幼魚は大きな斑が1列）、唇が厚い', 0],
    kr_loach: ['입수염 5쌍, 몸이 원통형. 꼬리지느러미 기부 위쪽에 작은 검은 점', 'Five pairs of barbels, round body. A small dark spot at the top of the tail base', '口ひげ5対、体は円筒形。尾びれ基部の上に小さな黒点', 0],
    kr_muddy_loach: ['미꾸리보다 옆으로 납작하고 수염이 더 김. 꼬리자루 위아래가 얇게 솟음', 'Flatter-sided than the pond loach, with longer barbels. Thin keels above and below the tail stalk', 'ミクリより側扁し、ひげが長い。尾柄の上下が薄く張り出す', 0],
    kr_eight_barbel_loach: ['5~6cm로 작고 입수염 4쌍. 몸 옆에 어두운 세로띠, 물풀 많은 얕은 곳에 삶', '5–6 cm, four pairs of barbels. Dark stripe along the side; lives in weedy shallows', '5〜6cmで口ひげ4対。体側に暗い縦帯、水草の多い浅場にすむ', 0],
    kr_mud_minnow: ['몸이 원통형이고 구름무늬 반점. 꼬리지느러미 끝이 거의 직선, 차가운 물에 삶', 'Round body with cloudy mottling. Nearly straight-edged tail; lives in cold water', '体は円筒形で雲状斑。尾びれの後縁がほぼ直線、冷たい水にすむ', 0],
    kr_oil_shiner: ['몸 옆에 타원형~네모꼴 갈색 반점 9~12개(산란기 수컷은 넓은 세로줄). 눈 아래에 작은 가시', 'Nine to twelve oval or squarish brown blotches along the side (a broad stripe in breeding males). A small spine under the eye', '体側に楕円〜四角の褐色斑が9〜12個（繁殖期のオスは太い縦帯）。目の下に小さなとげ', 0],
    kr_spotline_loach: ['몸 옆에 둥근 점이 한 줄로 늘어섬. 그 위로 가는 점줄', 'Round spots in a single row along the side, with a finer row of dots above', '体側に丸い斑が1列に並ぶ。その上に細かい点列', 0],
    kr_spined_loach: ['몸 옆에 세로로 긴 가로무늬(역삼각형)가 10여 개. 한강·금강 수계', 'About ten tall bar-like marks (inverted triangles) on the side. Han and Geum river systems', '体側に縦長の横斑（逆三角形）が10個ほど。漢江・錦江水系', 1],
    kr_south_loach: ['참종개와 비슷한 세로로 긴 가로무늬. 영산강·탐진강 등 전남 서남부 하천에만 삶', 'Tall bar-like marks like the Korean spined loach. Only in rivers of the south-west (Yeongsan, Tamjin)', 'チャムジョンゲに似た縦長の横斑。栄山江・耽津江など全羅南道南西部の川だけにすむ', 1],
    kr_longbody_loach: ['참종개보다 크고(10~15cm) 가로무늬가 더 굵음. 첫 무늬가 특히 진함', 'Larger than the Korean spined loach (10–15 cm) with thicker bars; the first one is darkest', 'チャムジョンゲより大きく（10〜15cm）、横斑が太い。最初の斑が特に濃い', 1],
    kr_koreocobitis: ['주둥이가 붉은빛을 띠고 몸에 구름무늬. 15cm 이상 자라며 큰 돌 밑에 삶', 'Reddish snout and cloudy mottling. Grows over 15 cm; lives under large stones', '吻が赤みを帯び、体に雲状斑。15cm以上になり、大きな石の下にすむ', 1],
    kr_niwaella: ['노란 바탕에 검은 가로띠가 촘촘함. 몸이 가늘고 길며 여울의 자갈 틈에 삶', 'Close-set black bars on yellow. Thin and long; lives among gravel in riffles', '黄色地に黒い横帯が密に並ぶ。細長く、瀬の砂利のすき間にすむ', 1],
    kr_goby: ['빨판 모양 배지느러미. 눈 앞에서 주둥이 쪽으로 붉은 갈색 V자 줄, 5~8cm', 'Pelvic fins form a sucker. A red-brown V of lines from the eyes over the snout; 5–8 cm', '吸盤状の腹びれ。目の前から吻にかけて赤褐色のV字の線、5〜8cm', 0],
    kr_goby_rhinogobius: ['밀어와 비슷하나 머리 전체에 갈색 구름무늬, 아가미뚜껑 위 뒤쪽에 검은 점. 몸 옆에 어두운 반점 5~6개', 'Like the common freshwater goby, but with brown cloud-like marks all over the head and a black spot at the upper rear of the gill cover; five or six dark blotches on the side', 'ミロに似るが、頭全体に褐色の雲状斑、えらぶた上後方に黒点。体側に暗斑5〜6個', 0],
    kr_dark_goby: ['전체가 검은 편, 가슴지느러미 기부에 황백색 띠. 성숙한 수컷은 첫째 등지느러미가 길게 뻗음', 'Dark overall, with a yellowish-white band at the base of the pectoral fin. Mature males have a long first dorsal fin', '全体に黒っぽく、胸びれの付け根に黄白色の帯。成熟したオスは第一背びれが長く伸びる', 0],
    kr_floating_goby: ['머리가 크고 납작하며 입이 큼. 몸 옆에 굵은 갈색 가로띠', 'Large flat head and big mouth. Broad brown bars on the side', '頭が大きく平たく、口が大きい。体側に太い褐色の横帯', 0],
    kr_dark_sleeper: ['배지느러미가 빨판이 아니라 둘로 갈라짐. 몸에 굵은 검은 띠 3개', 'Pelvic fins separate, not a sucker. Three broad dark saddles on the body', '腹びれは吸盤でなく左右に分かれる。体に太い黒い帯が3本', 1],
    kr_spotted_sleeper: ['동사리와 비슷하나 몸 옆 무늬가 구름처럼 얼룩지고 가슴지느러미 기부에 점', 'Like the dark sleeper but with cloudy blotches on the side and a spot at the pectoral base', 'ドンサリに似るが体側の模様が雲状で、胸びれ基部に斑点', 1],
    kr_catfish: ['입수염 2쌍(어릴 때 3쌍), 등지느러미가 아주 작음. 뒷지느러미가 꼬리까지 이어짐', 'Two pairs of barbels (three when young), a tiny dorsal fin. The anal fin runs to the tail', '口ひげ2対（幼魚は3対）、背びれがとても小さい。しりびれが尾まで続く', 0],
    kr_yellowhead_catfish: ['노란 바탕에 검은 큰 무늬. 수염 4쌍, 잡으면 "빠각빠각" 소리를 냄', 'Large dark blotches on yellow. Four pairs of barbels; makes a creaking sound when caught', '黄色地に大きな黒斑。ひげ4対、つかむと「ギギ」と音を出す', 0],
    kr_korean_bullhead: ['동자개보다 몸이 가늘고 길며 전체가 어두운 갈색으로 무늬가 흐림', 'Slimmer and longer than the yellow catfish, dark brown overall with faint markings', 'トンジャゲより細長く、全体に暗褐色で模様が薄い', 1],
    kr_torrent_catfish: ['10cm 안팎, 황갈색 몸에 무늬 없음. 위턱과 아래턱 길이가 같음, 한강·임진강 수계와 강원 동해안 하천', 'About 10 cm, plain yellow-brown. Upper and lower jaws equal; Han and Imjin river systems and east-coast streams of Gangwon', '10cmほど、黄褐色で無地。上あごと下あごが同じ長さ、漢江・臨津江水系と江原道の東海岸の川', 1],
    kr_south_torrent_catfish: ['퉁가리와 비슷하나 위턱이 아래턱보다 김. 금강·낙동강·섬진강 등 남부와 울진까지의 동해안 하천', 'Like the torrent catfish but the upper jaw is longer. Geum, Nakdong and Seomjin systems and east-coast streams as far north as Uljin', 'トゥンガリに似るが上あごが下あごより長い。錦江・洛東江・蟾津江など南部と、蔚珍までの東海岸の川', 1],
    kr_mandarin: ['아가미뚜껑에 청록색 눈 모양 점. 몸에 어두운 가로띠, 15~20cm', 'A blue-green eye-like spot on the gill cover. Dark bars on the body; 15–20 cm', 'えらぶたに青緑の眼状斑。体に暗い横帯、15〜20cm', 1],
    kr_ssogari: ['노란 바탕에 표범 같은 검은 무늬. 주둥이가 뾰족하고 30cm 이상 자람', 'Leopard-like black markings on yellow. Pointed snout; grows over 30 cm', '黄色地にヒョウ柄の黒斑。吻がとがり、30cm以上になる', 0],
    kr_snakehead: ['뱀 같은 머리와 긴 등·뒷지느러미. 몸 옆에 큰 검은 무늬가 두 줄', 'Snake-like head, long dorsal and anal fins. Two rows of large dark blotches', 'ヘビのような頭、長い背・しりびれ。体側に大きな黒斑が2列', 0],
    kr_paradise_fish: ['아가미뚜껑에 청록색 점. 수컷은 등·뒷지느러미가 길게 뻗음, 논 수로와 연못에 삶', 'Blue-green spot on the gill cover. Males have long trailing dorsal and anal fins; lives in ditches and ponds', 'えらぶたに青緑の斑。オスは背・しりびれが長く伸びる、用水路や池にすむ', 0],
    kr_medaka: ['3~4cm, 눈이 크고 위쪽에 붙음. 등지느러미가 몸 뒤쪽에 있고 수면 가까이 헤엄', '3–4 cm, large eyes set high. Dorsal fin far back; swims just under the surface', '3〜4cm、目が大きく上寄り。背びれが体の後方にあり、水面近くを泳ぐ', 0]
  };
  // [barbels accepted: 0 none / 1 one pair / 2 two pairs or more, pattern: s stripe head→tail / b bars back→belly / d dots·blotches / n plain,
  //  where: r riffle / p pool·slow water / w weedy still water·ditch, river systems (h Han·Imjin, g Geum·Mangyeong, n Nakdong, s Seomjin·Yeongsan, e east coast); '' = widespread]
  const FIND_TRAIT = {
    kr_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_korean_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_rosy_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_lanceolate_bitterling: ['1', 'sn', 'rp', 'hgns'],
    kr_striped_shiner: ['1', 's', 'pw', 'hgns'], kr_sword_bitterling: ['1', 'n', 'pw', 'gs'], kr_nakdong_bitterling: ['1', 'n', 'rp', 'n'], kr_rhombic_bitterling: ['01', 'sn', 'pw', 'hgns'],
    kr_big_bitterling: ['01', 'sn', 'pw', ''], kr_spiny_bitterling: ['01', 'sn', 'pw', 'hgns'], kr_crucian: ['0', 'n', 'pw', ''],
    kr_pale_chub: ['0', 'bn', 'rp', ''], kr_dark_chub: ['0', 's', 'p', 'gns'], kr_korean_chub: ['0', 's', 'rp', ''], kr_opsariichthys: ['0', 'bn', 'p', ''], kr_dace: ['0', 'sdn', 'rp', ''],
    kr_amur_minnow: ['0', 'sn', 'rp', ''], kr_kumgang_minnow: ['0', 'sn', 'r', 'hg'],
    kr_gudgeon: ['1', 's', 'rp', ''], kr_false_dace: ['0', 'sn', 'pw', ''], kr_shiri: ['0', 's', 'r', 'hge'], kr_true_shiri: ['0', 's', 'r', 'ns'], kr_true_squalidus: ['1', 'ds', 'pw', 'hgns'], kr_squalidus: ['1', 'sn', 'pw', ''], kr_slender_gudgeon: ['1', 'sd', 'pw', ''],
    kr_striped_gudgeon: ['1', 's', 'pw', 'hgs'], kr_dwarf_minnow: ['0', 'sn', 'w', ''], kr_sarcocheilichthys: ['01', 'sd', 'rp', 'hgns'], kr_rainbow_gudgeon: ['01', 'dn', 'pw', ''],
    kr_sand_loach: ['1', 'd', 'rp', ''], kr_false_gudgeon: ['1', 'd', 'pw', ''], kr_abbottina: ['1', 'd', 'rp', 'hgns'], kr_microphysogobio: ['1', 'd', 'rp', 'hgns'], kr_longfin_gudgeon: ['1', 'ds', 'r', 'hg'],
    kr_jeoni_gudgeon: ['1', 'd', 'rp', 'hgn'], kr_longnose_barbel: ['1', 'd', 'rp', 'hgns'], kr_barbel_steed: ['1', 'dn', 'p', 'hgns'],
    kr_loach: ['2', 'dn', 'w', ''], kr_muddy_loach: ['2', 'dn', 'pw', ''], kr_eight_barbel_loach: ['2', 'sd', 'w', ''], kr_mud_minnow: ['2', 'd', 'rp', ''], kr_oil_shiner: ['2', 'ds', 'rp', 'ne'],
    kr_spotline_loach: ['2', 'ds', 'p', 'hgns'], kr_spined_loach: ['2', 'b', 'r', 'hge'], kr_south_loach: ['2', 'b', 'rp', 's'], kr_longbody_loach: ['2', 'b', 'r', 'nse'], kr_koreocobitis: ['2', 'd', 'r', 'h'], kr_niwaella: ['2', 'bd', 'r', 'n'],
    kr_goby: ['0', 'd', 'rp', ''], kr_goby_rhinogobius: ['0', 'd', 'p', ''], kr_dark_goby: ['0', 'n', 'p', ''], kr_floating_goby: ['0', 'b', 'p', 'ens'], kr_dark_sleeper: ['0', 'b', 'rp', ''],
    kr_spotted_sleeper: ['0', 'd', 'p', 'hgs'],
    kr_catfish: ['2', 'dn', 'pw', ''], kr_yellowhead_catfish: ['2', 'd', 'p', ''], kr_korean_bullhead: ['2', 'n', 'rp', 'hgns'], kr_torrent_catfish: ['2', 'n', 'r', 'he'], kr_south_torrent_catfish: ['2', 'n', 'r', 'gnse'],
    kr_mandarin: ['0', 'b', 'r', ''], kr_ssogari: ['0', 'd', 'rp', ''], kr_snakehead: ['0', 'd', 'w', ''], kr_paradise_fish: ['0', 'b', 'w', ''], kr_medaka: ['0', 'n', 'w', '']
  };
  const FIND_QS = [
    { k: 'barb', name: () => L('입수염', 'Barbels (whiskers)', '口ひげ'), opts: [['0', () => L('없음', 'None', 'なし')], ['1', () => L('1쌍', 'One pair', '1対')], ['2', () => L('2쌍 이상', 'Two pairs or more', '2対以上')]] },
    { k: 'pat', name: () => L('몸 무늬', 'Body pattern', '体の模様'), opts: [['s', () => L('머리→꼬리 줄', 'Stripe, head to tail', '頭→尾の縦線')], ['b', () => L('등→배 띠', 'Bars, back to belly', '背→腹の横帯')], ['d', () => L('점·얼룩', 'Dots or blotches', '点・まだら')], ['n', () => L('무늬 없음', 'Plain', '模様なし')]] },
    { k: 'col', name: () => L('몸 색', 'Body colour', '体の色'), opts: [['s', () => L('은빛·흰빛', 'Silvery, pale', '銀色・白っぽい')], ['y', () => L('누런빛·갈색', 'Yellowish, brown', '黄色っぽい・茶色')], ['k', () => L('검은빛·어두운 색', 'Dark, blackish', '黒っぽい・暗い色')]] },
    { k: 'size', name: () => L('잡은 크기', 'Size caught', '採れた大きさ'), opts: [['s', () => L('6cm 이하', 'Up to 6 cm', '6cm以下')], ['m', () => '6–12cm'], ['l', () => L('12cm 이상', '12 cm or more', '12cm以上')]] },
    { k: 'hab', name: () => L('잡은 곳', 'Where caught', '採れた場所'), opts: [['r', () => L('물살 빠른 여울', 'Fast riffle', '流れの速い瀬')], ['p', () => L('소·느린 물', 'Pool or slow water', '淵・ゆるい流れ')], ['w', () => L('수초 많은 고인 물·수로', 'Weedy still water, ditch', '水草の多い止水・水路')]] },
    { k: 'sys', name: () => L('수계', 'River system', '水系'), opts: [['h', () => L('한강·임진강', 'Han, Imjin', '漢江・臨津江')], ['g', () => L('금강·만경강', 'Geum, Mangyeong', '錦江・万頃江')], ['n', () => L('낙동강', 'Nakdong', '洛東江')], ['s', () => L('섬진강·영산강', 'Seomjin, Yeongsan', '蟾津江・栄山江')], ['e', () => L('동해로 흐르는 하천', 'East-coast streams', '東海へ流れる川')]] }
  ];
  // species whose fins can show strong orange or red (mostly breeding males: NIBR descriptions and FishBase, checked against our drawings). Used one way only:
  // orange fins seen in a photo count against the others; none seen says nothing, as females and young are plain
  const FIND_WARMFIN = ['kr_bitterling', 'kr_korean_bitterling', 'kr_rosy_bitterling', 'kr_lanceolate_bitterling', 'kr_striped_shiner', 'kr_sword_bitterling', 'kr_nakdong_bitterling',
    'kr_rhombic_bitterling', 'kr_big_bitterling', 'kr_pale_chub', 'kr_dark_chub', 'kr_korean_chub', 'kr_opsariichthys', 'kr_kumgang_minnow', 'kr_sarcocheilichthys', 'kr_rainbow_gudgeon',
    'kr_longnose_barbel', 'kr_longfin_gudgeon', 'kr_paradise_fish', 'kr_goby_rhinogobius', 'kr_goby', 'kr_koreocobitis'];
  // size reached in the wild (NIBR descriptions) where it differs clearly from the aquarium size used for planning
  const FIND_SIZE = { kr_bitterling: 5.5, kr_big_bitterling: 15, kr_opsariichthys: 25, kr_sand_loach: 15, kr_mud_minnow: 15, kr_korean_bullhead: 20 };
  // ---- Precomputed visual signatures extracted from 64 Naturing-verified photoreal cutouts (img/sprite/fish/kr_*_real.webp)
  // via tools/build_find_sigs.mjs — r: aspect ratio, p[10]: body depth contour, c[9]: dorsal/mid/belly CIE Lab, g[40]: 10x4 flank luminance pattern.
  const FIND_REAL_SIG = {
    kr_bitterling: { r: 2.59, p: [64,37,61,99,99,99,99,77,71,58], c: [56,8,5,53,11,4,54,15,13], g: [58,-16,5,-28,-9,32,48,52,15,-17,-29,-29,4,21,28,21,15,9,-37,-40,-99,-52,-14,5,-6,11,31,36,-10,-34,14,15,39,-13,-23,8,37,7,-18,-37] },
    kr_korean_bitterling: { r: 2.57, p: [62,35,75,99,99,99,96,77,70,56], c: [62,0,8,59,0,9,58,6,16], g: [24,-1,29,-31,8,38,48,45,17,-18,-30,-11,14,31,38,23,20,14,-29,-28,-96,-58,-40,-21,-9,16,37,23,-6,-31,13,27,22,-20,-28,14,30,2,-19,-55] },
    kr_rosy_bitterling: { r: 2.29, p: [57,31,64,99,99,99,99,74,67,53], c: [59,1,5,57,2,5,62,7,11], g: [-1,-1,71,-34,-53,-6,28,30,-14,-41,-36,-58,-31,-3,21,16,6,18,-24,-21,-80,-34,-6,11,5,10,30,24,-8,-13,32,36,57,5,7,25,50,19,-6,-30] },
    kr_lanceolate_bitterling: { r: 2.69, p: [58,33,62,99,99,99,98,77,70,55], c: [59,-1,14,60,-3,12,65,2,16], g: [-1,-1,0,-37,-64,-20,24,31,9,-53,-59,-65,-42,-2,15,21,8,-3,-18,-8,-80,-17,6,9,10,30,29,9,10,9,41,48,36,9,5,40,48,28,7,-13] },
    kr_striped_shiner: { r: 2.66, p: [56,31,72,99,99,99,82,69,64,52], c: [61,-1,9,56,-3,6,65,-1,9], g: [-3,-3,42,-34,-35,12,32,34,6,-34,-31,-16,1,16,-2,-15,-35,-24,-23,-20,-91,-51,-30,-38,-18,8,17,22,17,7,51,65,41,11,2,30,52,26,18,-4] },
    kr_sword_bitterling: { r: 2.55, p: [63,35,77,99,99,99,92,70,65,52], c: [47,0,13,47,-2,16,51,1,19], g: [13,-35,1,-59,-51,-4,27,29,9,-20,-64,-46,-21,15,11,7,-8,-22,-2,-7,-67,-24,-2,8,-11,12,13,17,29,12,43,73,34,-12,1,48,66,13,-17,-11] },
    kr_nakdong_bitterling: { r: 2.38, p: [58,33,77,99,99,99,99,77,71,56], c: [52,-1,16,55,-5,17,58,3,23], g: [21,49,22,-82,-56,-4,19,25,-1,-53,-52,-47,-31,-3,10,19,3,-6,-26,-2,-76,-22,0,12,10,25,24,23,7,1,21,33,26,2,-3,31,45,45,11,-21] },
    kr_rhombic_bitterling: { r: 2.44, p: [61,33,76,99,99,99,97,79,71,56], c: [63,-1,6,59,-1,7,65,1,13], g: [-1,-1,47,-43,-19,26,44,42,-6,-35,-42,-40,-26,16,32,27,16,15,-75,-21,-83,-27,7,-2,-4,-5,10,25,-33,-9,8,57,34,9,1,21,36,25,1,-29] },
    kr_big_bitterling: { r: 2.22, p: [53,30,69,99,99,99,99,73,66,54], c: [56,0,8,56,-2,8,65,0,11], g: [-2,-2,49,-54,-61,-22,4,19,-2,-37,-52,-61,-43,-7,6,4,-2,-5,-47,5,-50,-6,9,1,-4,10,10,18,6,23,54,70,54,13,12,30,40,26,2,-9] },
    kr_spiny_bitterling: { r: 2.22, p: [53,30,64,99,99,99,99,72,67,53], c: [63,-1,9,60,-2,7,66,-1,10], g: [-1,-1,67,-27,-51,1,29,45,6,-52,-51,-52,-51,-12,12,16,2,-11,-18,-7,-81,-35,-9,-16,5,28,12,14,14,18,33,39,42,3,11,37,37,22,-2,-14] },
    kr_crucian: { r: 2.54, p: [66,44,82,88,99,99,99,81,76,60], c: [60,1,16,64,0,18,64,1,15], g: [-75,17,-41,-87,-43,-11,4,26,8,-53,-38,-29,-1,22,33,34,43,34,19,-24,-27,-12,-7,4,22,32,33,12,51,-19,-33,36,16,-10,9,18,19,-1,14,4] },
    kr_pale_chub: { r: 3, p: [90,77,74,85,99,99,90,80,65,54], c: [58,1,4,59,-2,3,62,7,10], g: [-41,-69,-34,-16,4,12,41,31,3,-52,-97,-10,-7,0,1,-1,2,-2,-24,-46,-1,39,21,13,2,16,18,4,-13,-31,74,53,29,11,7,25,12,17,11,0] },
    kr_dark_chub: { r: 3.59, p: [64,37,77,96,99,99,77,77,73,62], c: [51,-1,13,46,-2,9,62,0,17], g: [-54,-37,-21,-13,7,29,41,36,16,-21,-27,0,-9,-3,-25,-30,-39,-34,-17,-1,-65,-37,-31,-24,-17,-9,-15,-12,9,3,49,58,42,34,39,51,49,29,26,25] },
    kr_korean_chub: { r: 3.23, p: [56,70,71,81,99,99,72,84,66,56], c: [50,0,6,52,-1,12,62,9,24], g: [-60,-71,-55,-49,-22,9,24,16,-10,-38,-49,-31,-19,-6,-7,-5,-7,-4,-15,-21,-19,16,15,16,11,27,19,13,-6,-17,66,63,36,18,30,37,39,35,17,3] },
    kr_opsariichthys: { r: 3.79, p: [59,31,69,64,99,99,73,88,88,57], c: [72,-6,10,54,-7,11,61,-4,13], g: [31,57,59,51,40,42,52,56,39,14,10,-17,-16,-18,-13,-2,1,-21,-30,-14,-2,13,12,-4,-14,-36,-50,-49,-44,-21,30,13,-1,-40,-34,-15,-21,-35,-35,11] },
    kr_dace: { r: 4.09, p: [68,40,75,99,99,99,90,88,80,68], c: [50,5,22,50,3,23,62,3,25], g: [-48,-56,-43,-24,15,35,40,33,8,-28,-26,-5,3,-8,-3,-13,-38,-25,-11,1,-77,-37,-26,-6,7,7,-6,-12,-20,5,45,55,49,29,48,43,42,21,20,8] },
    kr_amur_minnow: { r: 4.2, p: [72,41,80,99,99,99,82,82,75,62], c: [44,3,19,47,1,18,65,1,19], g: [-38,-55,-40,-41,-18,5,15,14,-6,-40,-23,-15,-14,-15,-26,-16,-33,-37,-17,-3,-43,-6,-8,8,15,9,1,-7,-7,-3,64,64,65,48,46,44,44,37,22,10] },
    kr_kumgang_minnow: { r: 3.62, p: [69,38,73,94,99,99,73,75,64,53], c: [55,4,23,54,7,28,70,4,24], g: [35,10,-29,-24,-36,-28,-8,-16,-34,-52,-10,-18,-7,15,6,14,11,-10,-17,-5,-53,-32,-20,-19,-11,-12,-27,-28,-17,-15,74,62,73,44,34,34,31,40,35,8] },
    kr_gudgeon: { r: 3.84, p: [69,40,71,69,99,99,78,85,71,57], c: [53,3,19,43,1,15,67,0,16], g: [3,-8,2,3,-4,11,21,18,4,-10,2,2,3,3,-11,-35,-43,-41,-31,-12,-72,-45,-50,-45,-35,-21,-11,-12,11,-13,62,60,47,37,38,42,42,37,34,18] },
    kr_false_dace: { r: 3.48, p: [71,39,69,73,99,99,84,73,69,56], c: [54,1,15,54,0,15,69,0,16], g: [18,-41,-54,-49,-26,3,21,17,-14,-36,-25,-10,5,15,24,13,-10,-15,0,6,-73,-46,-35,-33,-22,-15,-6,-9,-9,4,49,49,52,33,30,43,50,34,39,24] },
    kr_shiri: { r: 3.55, p: [68,33,68,59,99,99,64,81,66,46], c: [52,2,22,51,3,25,66,1,17], g: [68,-26,-41,-17,-19,-39,-35,-39,-52,-43,-19,-20,-4,-1,12,20,10,6,-2,-10,-38,-9,-10,-10,-3,-3,-6,-28,-23,-24,63,56,44,36,39,43,38,37,42,4] },
    kr_true_shiri: { r: 4.08, p: [75,43,75,72,99,99,70,68,63,53], c: [49,-1,13,50,-4,9,64,-1,8], g: [-32,-45,-46,-35,-33,-10,3,-1,-23,-39,-4,-1,4,17,21,18,9,-2,-20,2,-80,-29,-19,-15,-27,-8,-18,-20,5,1,63,57,40,28,44,43,42,46,39,23] },
    kr_squalidus: { r: 3.66, p: [67,38,74,72,99,99,81,77,72,58], c: [56,1,12,60,0,12,68,0,10], g: [-51,-87,-63,-44,-30,2,30,25,8,-37,-36,-12,2,14,24,24,1,-3,-5,-5,-68,-31,-16,-9,10,16,5,-4,27,14,24,35,26,18,40,46,40,33,19,18] },
    kr_true_squalidus: { r: 3.56, p: [68,37,72,70,99,99,79,75,68,57], c: [60,1,15,57,0,9,68,0,12], g: [-3,-45,-40,-26,-11,14,22,23,-1,-27,-18,-10,21,28,24,3,-9,-22,-15,3,-87,-48,-44,-43,-11,-15,-19,-11,0,-6,65,47,38,12,42,45,47,38,19,21] },
    kr_slender_gudgeon: { r: 3.77, p: [72,39,67,67,99,99,83,74,62,53], c: [61,0,15,54,-1,11,68,0,11], g: [43,-25,-26,-15,15,-6,8,7,-11,-27,-3,8,26,30,5,-3,-13,-19,-9,2,-77,-52,-47,-46,-46,-25,-19,-22,-1,-16,67,64,52,28,24,40,25,28,22,13] },
    kr_striped_gudgeon: { r: 3.53, p: [74,44,72,74,99,99,81,77,68,57], c: [57,0,20,41,0,16,65,-1,17], g: [18,8,9,15,12,24,28,27,18,2,2,8,4,-3,-4,-15,-27,-23,-14,2,-87,-53,-48,-65,-50,-36,-24,-24,-12,-14,48,54,57,38,30,26,25,14,21,11] },
    kr_dwarf_minnow: { r: 3.63, p: [76,42,76,99,99,99,80,78,71,60], c: [58,2,20,54,0,18,67,0,15], g: [-5,-24,-8,-8,-5,27,44,30,-7,-26,3,5,-2,-5,-25,-37,-37,-45,-35,-8,-56,-27,-15,-22,-33,-15,-17,-6,0,-27,84,64,74,28,6,26,34,35,30,7] },
    kr_sarcocheilichthys: { r: 3.11, p: [63,38,69,84,99,99,77,80,65,52], c: [48,2,17,42,2,12,58,3,18], g: [0,-11,-22,1,-14,-10,2,10,-6,-21,-11,-8,-4,7,0,-14,-15,-16,3,1,-84,-54,-46,-40,-25,-18,-11,-27,-8,-5,58,67,44,27,38,52,55,48,43,14] },
    kr_rainbow_gudgeon: { r: 2.76, p: [59,36,66,85,99,99,80,80,78,51], c: [33,1,10,37,1,15,38,1,13], g: [15,32,-1,-16,-20,25,47,-5,-45,-4,-17,11,21,29,27,22,-7,-58,-68,-18,-71,-28,-17,-3,-1,24,33,-23,-61,-19,31,17,-21,28,36,39,47,35,-24,9] },
    kr_sand_loach: { r: 3.97, p: [61,32,61,46,99,99,99,92,73,51], c: [59,1,17,53,1,22,76,-1,14], g: [39,-1,-20,-17,-22,-18,4,9,-36,5,14,-9,14,13,11,-28,0,-38,-40,-22,-43,-36,-16,-37,-22,-40,-21,-17,-38,-23,60,67,54,36,47,27,35,52,19,37] },
    kr_false_gudgeon: { r: 3.91, p: [62,55,60,79,99,99,98,91,81,72], c: [53,2,15,42,3,15,71,2,14], g: [0,15,-3,5,-25,6,-9,1,-9,-10,0,10,-10,6,0,-15,-31,-39,-26,-12,-40,-49,-39,-27,-24,-36,-35,-22,-29,-21,54,60,51,48,57,55,56,45,9,32] },
    kr_abbottina: { r: 3.42, p: [63,36,59,50,99,99,92,86,77,46], c: [57,1,17,44,2,17,67,0,15], g: [78,-3,-6,12,24,-7,-27,-6,-9,-22,18,26,9,-8,-14,1,-16,-14,-42,-5,-44,-46,-25,-29,-15,-26,-51,-39,-38,-28,56,66,43,38,33,25,32,30,34,-2] },
    kr_microphysogobio: { r: 3.76, p: [60,35,63,58,99,99,78,83,72,51], c: [61,1,18,50,2,18,69,1,17], g: [-1,-1,-9,28,18,2,-17,-1,-7,-27,15,19,-5,9,5,0,-4,-7,-22,-5,-68,-60,-53,-38,-36,-31,-24,-14,-40,-26,45,61,52,37,38,47,43,42,42,-4] },
    kr_longfin_gudgeon: { r: 2.66, p: [51,26,52,87,99,99,87,72,65,39], c: [70,0,16,51,2,18,65,1,17], g: [-1,-1,93,82,64,51,41,-18,-23,-3,-9,-27,-6,10,-14,-14,-14,-5,-25,-29,-38,-27,-28,-29,-21,-12,-25,-49,-28,-29,-4,23,15,10,18,23,17,18,28,-13] },
    kr_jeoni_gudgeon: { r: 3.59, p: [62,33,62,55,99,99,81,82,73,46], c: [64,1,18,56,1,18,73,0,13], g: [-1,-1,-21,-30,26,-11,-15,3,-9,-17,13,11,1,6,10,-11,-6,-3,-15,-4,-83,-44,-37,-53,-50,-34,-7,-3,-8,-17,61,59,47,28,28,41,35,48,55,8] },
    kr_longnose_barbel: { r: 3.65, p: [72,36,67,58,99,99,86,79,63,52], c: [61,-1,13,54,-1,12,67,-1,11], g: [64,26,-10,-3,6,-14,11,5,8,-13,-22,-12,-4,6,14,8,2,-15,-7,2,-99,-42,-40,-55,-45,-20,-29,-34,-1,1,37,55,42,36,33,31,23,14,12,33] },
    kr_barbel_steed: { r: 3.75, p: [69,42,70,65,99,99,81,74,67,56], c: [63,-1,10,64,-2,10,70,0,8], g: [-52,-86,-64,-51,-20,7,29,27,17,-32,-49,-18,-9,12,40,36,22,7,19,11,-65,-9,-16,-22,9,16,6,-22,16,8,19,41,21,18,44,29,9,22,3,27] },
    kr_loach: { r: 5.49, p: [69,83,86,99,99,76,76,99,97,62], c: [48,4,24,47,3,24,57,5,29], g: [16,-11,-20,-4,24,10,13,-13,-48,-58,-35,-30,-21,-26,4,-44,-14,-11,-26,4,-67,-45,-11,18,28,8,19,-19,-21,18,55,24,16,40,33,41,60,58,42,-8] },
    kr_muddy_loach: { r: 5.88, p: [81,74,82,99,99,92,89,99,99,74], c: [39,5,20,36,5,21,53,6,28], g: [10,-21,-8,-10,0,9,6,-14,-39,-31,-29,-18,-11,-26,-37,-30,-31,-15,-36,-20,-37,-29,-20,3,8,-3,-9,-15,-18,-9,30,38,45,56,64,54,62,60,63,8] },
    kr_eight_barbel_loach: { r: 4.43, p: [69,64,75,99,99,94,72,92,78,58], c: [63,4,24,58,7,24,65,5,22], g: [61,21,11,8,12,42,47,30,12,-16,21,12,-4,0,-23,-18,-17,-11,-24,5,-55,-62,-57,-32,26,17,-4,-36,-31,-51,74,62,-1,0,17,0,8,-9,-3,-31] },
    kr_mud_minnow: { r: 5.47, p: [78,70,72,99,99,99,89,98,95,78], c: [39,6,20,34,7,19,57,7,26], g: [26,17,-5,-9,-12,2,2,-17,-29,-22,-8,-3,-5,-3,-20,-41,-43,-32,-31,-24,-20,-27,-25,-28,-35,-15,-23,-21,-8,-16,41,54,47,40,43,66,69,59,48,6] },
    kr_oil_shiner: { r: 5.26, p: [70,61,65,80,99,99,83,86,87,77], c: [60,7,29,50,8,34,67,4,28], g: [74,67,60,47,2,-43,-37,-33,-31,-28,1,-7,-14,-6,-11,-10,-10,-6,-9,-8,16,6,-7,-9,-28,-44,-42,-33,-45,-31,22,30,15,-7,-8,10,39,44,50,25] },
    kr_spotline_loach: { r: 4.44, p: [71,54,68,54,99,99,68,90,87,54], c: [59,3,20,50,4,21,70,1,16], g: [14,-2,12,-3,-12,4,15,17,5,-1,0,8,14,17,6,-7,-22,-18,-11,-7,-55,-50,-57,-39,-44,-38,-38,-51,-39,-15,56,54,38,35,44,37,38,46,50,0] },
    kr_spined_loach: { r: 4, p: [71,44,69,64,99,99,69,88,83,54], c: [56,4,20,43,5,23,61,3,22], g: [40,19,10,19,3,20,28,23,19,8,3,17,13,19,13,-12,-21,-32,-11,4,-84,-46,-42,-52,-43,-42,-51,-47,-30,-19,36,53,29,23,12,10,33,24,45,8] },
    kr_south_loach: { r: 5.99, p: [85,67,67,89,99,99,82,88,92,81], c: [52,5,27,42,7,30,62,4,27], g: [33,19,1,-6,-2,7,0,5,7,-15,-8,-3,7,10,8,7,12,-3,-55,-48,-56,-40,-21,-23,-39,-59,-49,-33,-5,-4,41,27,13,6,16,14,51,73,76,37] },
    kr_longbody_loach: { r: 4.86, p: [68,65,69,66,99,99,63,86,78,51], c: [51,4,19,44,5,21,65,3,21], g: [33,11,-2,3,-23,-11,-14,-3,-19,-33,8,13,16,5,1,-13,-10,-26,-25,-11,-44,-29,-43,-39,-42,-20,-20,-31,-51,-23,54,48,31,29,44,50,39,52,69,29] },
    kr_koreocobitis: { r: 6.56, p: [90,86,86,99,99,82,82,99,94,65], c: [39,6,27,29,8,24,42,9,33], g: [8,30,37,46,28,-5,21,3,-18,-19,-37,-23,-11,-34,-42,-39,-52,-8,-60,7,-21,-37,-20,-15,-21,14,-19,2,-43,-15,40,20,25,34,28,21,68,67,30,11] },
    kr_niwaella: { r: 4.97, p: [73,76,77,95,99,94,68,91,85,55], c: [56,3,21,53,5,21,67,2,20], g: [26,18,-22,-3,-4,-1,2,7,1,-26,-9,3,3,10,-8,-25,-54,-31,-30,-17,-49,-43,-50,-39,-31,3,-6,-10,-32,-8,76,47,15,16,39,37,51,43,65,38] },
    kr_goby: { r: 3.57, p: [70,48,86,95,97,99,99,97,83,79], c: [53,5,19,36,6,17,53,4,14], g: [69,60,42,21,23,1,19,17,-12,20,16,6,-2,-2,-25,-22,-23,-34,-26,0,-49,-27,-27,-40,-40,-48,-46,-18,-31,-50,50,55,36,9,2,31,19,-2,9,16] },
    kr_goby_rhinogobius: { r: 3.83, p: [70,51,89,99,99,95,99,99,72,56], c: [75,1,14,62,3,19,70,1,15], g: [62,74,67,33,2,1,7,16,8,2,43,29,12,18,9,10,6,-9,-33,3,-41,-35,-45,-48,-46,-46,-60,-40,-31,-32,16,25,23,7,4,2,-3,5,-2,-12] },
    kr_dark_goby: { r: 3.59, p: [76,55,90,99,99,90,99,99,83,55], c: [46,3,15,33,4,14,44,2,13], g: [58,80,43,22,34,16,36,28,2,27,8,6,10,-15,-12,-11,-18,-22,-5,36,-64,-26,-54,-50,-35,-49,-45,-17,-25,-37,13,32,24,-3,-6,1,14,14,11,-23] },
    kr_floating_goby: { r: 3.76, p: [67,44,92,99,99,90,99,99,64,55], c: [56,2,19,46,2,17,61,1,16], g: [48,58,14,1,7,-20,13,1,-2,-5,14,17,-6,13,-18,0,-31,-25,-36,12,-80,-45,-36,-71,-46,-15,-47,-12,-8,-6,30,41,28,27,34,38,31,18,37,26] },
    kr_dark_sleeper: { r: 3.55, p: [70,48,96,99,94,96,99,99,68,57], c: [48,2,15,37,3,14,49,2,17], g: [52,70,44,-37,40,0,14,24,-3,32,-10,-1,19,-41,14,-57,-10,-16,7,31,-77,-34,-33,-73,-1,-43,-17,-16,19,2,10,5,13,-10,-5,15,9,7,37,18] },
    kr_spotted_sleeper: { r: 3.31, p: [73,55,92,99,98,96,99,98,67,57], c: [49,4,18,35,5,16,50,3,20], g: [38,74,59,-17,21,10,8,9,7,48,9,11,9,-33,-18,-46,-17,-21,17,31,-73,-38,-57,-58,-34,-45,-20,-15,16,-6,-5,15,40,2,11,12,7,14,19,13] },
    kr_catfish: { r: 5.07, p: [71,74,84,91,98,99,99,99,84,68], c: [39,-1,9,36,-2,9,41,-1,9], g: [3,4,21,9,-4,4,-16,-41,12,24,-6,-38,-32,-24,-14,-6,-37,10,-33,-7,-61,-43,15,11,19,33,1,31,50,-14,-11,-40,-48,-39,27,65,24,46,35,73] },
    kr_yellowhead_catfish: { r: 3.38, p: [68,56,79,79,86,99,99,81,66,64], c: [43,5,26,38,7,36,52,5,38], g: [52,65,-33,-9,-14,5,-25,-32,-35,1,-24,-22,20,-1,-8,64,-15,-38,-27,-42,-10,-12,32,-45,-13,14,-38,-5,-9,-21,61,63,35,34,31,17,-26,-18,-4,32] },
    kr_korean_bullhead: { r: 3.58, p: [71,62,83,78,85,99,99,76,65,65], c: [39,5,20,32,7,21,44,3,21], g: [62,36,-26,17,26,24,-7,35,-10,26,-38,-12,-29,0,-19,48,-42,-32,-3,0,-57,31,-29,0,9,-2,-62,-16,-20,-27,57,67,32,23,13,12,-48,-18,-8,-11] },
    kr_torrent_catfish: { r: 4.82, p: [77,77,96,96,98,96,99,99,77,74], c: [36,21,35,35,25,37,46,18,42], g: [39,-21,-8,6,12,11,2,-9,-53,-45,-25,-18,-16,-18,-1,-6,-27,-26,-48,-22,-35,2,2,-10,7,10,-20,-19,-34,-22,53,78,53,52,67,29,-15,48,-3,30] },
    kr_south_torrent_catfish: { r: 4.1, p: [72,75,85,82,95,99,99,90,72,75], c: [41,14,24,37,18,29,50,11,31], g: [61,-4,-2,7,0,14,12,-2,-28,7,-23,-25,-26,-7,-18,-23,-34,-21,-49,-11,-54,-18,-16,-3,2,4,-19,-44,-34,-36,37,71,58,55,54,25,25,50,21,-8] },
    kr_mandarin: { r: 2.62, p: [61,82,97,94,93,99,99,99,70,57], c: [46,4,18,35,3,17,39,1,20], g: [70,68,17,1,14,50,0,36,35,12,12,34,12,-20,-16,-11,-46,-19,-19,22,-72,-50,-32,-34,-18,-14,-22,8,27,48,-32,20,-24,-29,-39,-10,-6,-9,13,25] },
    kr_ssogari: { r: 2.8, p: [58,78,99,96,93,99,99,99,70,56], c: [53,3,19,42,3,20,43,0,21], g: [81,59,-3,-8,24,31,33,50,34,9,21,23,0,-2,-5,2,-11,-28,-18,29,-72,-37,-41,-24,-11,-21,0,-13,15,58,-22,6,-27,-28,-43,-32,-3,-34,-18,28] },
    kr_snakehead: { r: 4.33, p: [75,89,97,99,99,99,99,97,65,54], c: [53,2,18,36,4,13,47,0,17], g: [18,28,30,38,21,31,41,41,60,48,-39,-32,-14,-19,-48,-14,-34,-10,-15,-31,-55,-63,-55,-15,-10,2,29,24,22,34,-29,-23,-24,6,-6,-4,0,4,18,46] },
    kr_paradise_fish: { r: 2.55, p: [99,99,99,98,92,93,99,99,80,59], c: [46,-1,16,47,0,22,42,-1,21], g: [27,38,1,-22,-14,-10,33,33,16,-3,-13,-5,-18,24,43,56,43,23,6,-30,-27,-35,-45,-5,8,29,37,36,17,24,-19,-2,-58,-76,-49,-56,-30,23,14,-13] },
    kr_medaka: { r: 4.35, p: [85,53,99,99,99,99,99,91,83,67], c: [60,2,20,58,1,15,72,-1,8], g: [25,14,7,-1,-13,-30,-29,-6,-21,-54,3,-15,-34,-33,-25,-30,-36,-23,-34,-49,33,25,28,28,18,-9,-8,-21,-8,-36,70,82,68,36,19,8,14,5,10,23] }
  };
  // flip-invariant visual similarity (0..99%) between a photo signature and a photoreal reference signature
  function findRealSim(sig, ref) {
    if (!sig || !ref || !sig.p || !sig.c || !sig.g) return null;
    const sR = Math.exp(-Math.pow(Math.log(Math.max(1, sig.r) / Math.max(1, ref.r)) / 0.34, 2));
    // 3-band CIE Lab colour similarity (prioritizes chroma & dorsal-belly contrast over raw exposure)
    let cErr = 0;
    for (let b = 0; b < 3; b++) {
      const k = b * 3;
      const dL = (sig.c[k] - ref.c[k]) * 0.45, da = (sig.c[k + 1] - ref.c[k + 1]) * 1.35, db = (sig.c[k + 2] - ref.c[k + 2]) * 1.35;
      cErr += Math.hypot(dL, da, db);
    }
    const dContr = Math.abs((sig.c[6] - sig.c[0]) - (ref.c[6] - ref.c[0])) * 0.45;
    const sC = Math.exp(-Math.pow((cErr / 3 + dContr) / 24, 2));
    // evaluate both left-facing & right-facing orientation hypotheses jointly on contour + 10x4 pattern grid
    const orientScore = (flip) => {
      let pDiff = 0;
      for (let i = 0; i < 10; i++) pDiff += Math.abs(sig.p[i] - ref.p[flip ? 9 - i : i]);
      const sP = Math.max(0, 1 - (pDiff / 10) / 48);
      let dot = 0, n1 = 0, n2 = 0;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
        const a = sig.g[r * 10 + c], b = ref.g[r * 10 + (flip ? 9 - c : c)];
        dot += a * b; n1 += a * a; n2 += b * b;
      }
      const cos = (n1 > 0 && n2 > 0) ? dot / Math.sqrt(n1 * n2) : 0;
      const sG = Math.max(0, Math.min(1, (cos + 0.25) / 1.25));
      return 0.5 * sP + 0.5 * sG;
    };
    const sPG = Math.max(orientScore(false), orientScore(true));
    return Math.max(0, Math.min(99, Math.round(100 * (0.24 * sR + 0.26 * sC + 0.50 * sPG))));
  }
  function extractPhotoSig(fpIdx, us, vs, pL, pA, pB, u0, len, v0, dep, ratio) {
    const n = fpIdx.length;
    if (n < 30 || !(len > 6 && dep > 2)) return null;
    const S = 10, loV = new Float32Array(S).fill(1e9), hiV = new Float32Array(S).fill(-1e9);
    const bSum = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    const ls = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const i = fpIdx[k], uf = (us[k] - u0) / len, vf = (vs[k] - v0) / dep;
      ls[k] = pL[i];
      if (uf >= 0.05 && uf < 0.95) {
        const b = Math.min(S - 1, Math.floor(((uf - 0.05) / 0.90) * S));
        if (vs[k] < loV[b]) loV[b] = vs[k];
        if (vs[k] > hiV[b]) hiV[b] = vs[k];
      }
      if (uf >= 0.18 && uf <= 0.82 && vf >= 0.08 && vf <= 0.92) {
        const bi = vf < 0.36 ? 0 : (vf < 0.64 ? 1 : 2);
        const q = bSum[bi]; q[0] += pL[i]; q[1] += pA[i]; q[2] += pB[i]; q[3]++;
      }
    }
    const p = Array.from({ length: S }, (_, b) => hiV[b] > loV[b] ? Math.min(99, Math.round(((hiV[b] - loV[b]) / dep) * 90)) : 0);
    const c = [];
    for (let bi = 0; bi < 3; bi++) {
      const q = bSum[bi], cnt = Math.max(1, q[3]);
      c.push(Math.round(q[0] / cnt), Math.round(q[1] / cnt), Math.round(q[2] / cnt));
    }
    const sortedL = Float32Array.from(ls).sort();
    const cap = sortedL[Math.min(n - 1, Math.round(0.78 * (n - 1)))];
    const GU = 10, GV = 4, gSum = new Float32Array(GU * GV), gCnt = new Float32Array(GU * GV);
    let allS = 0, allN = 0;
    for (let k = 0; k < n; k++) {
      const uf = (us[k] - (u0 + len * 0.14)) / (len * 0.72), vf = (vs[k] - (v0 + dep * 0.22)) / (dep * 0.56);
      if (uf < 0 || uf >= 1 || vf < 0 || vf >= 1) continue;
      const iu = Math.min(GU - 1, (uf * GU) | 0), iv = Math.min(GV - 1, (vf * GV) | 0);
      const lv = Math.min(ls[k], cap);
      gSum[iv * GU + iu] += lv; gCnt[iv * GU + iu]++; allS += lv; allN++;
    }
    const mean = allN ? allS / allN : 50;
    const gArr = new Float32Array(GU * GV); let mu = 0;
    for (let i = 0; i < GU * GV; i++) { gArr[i] = gCnt[i] ? gSum[i] / gCnt[i] : mean; mu += gArr[i]; }
    mu /= (GU * GV);
    let norm = 0;
    for (let i = 0; i < GU * GV; i++) { gArr[i] -= mu; norm += gArr[i] * gArr[i]; }
    norm = Math.sqrt(norm) || 1;
    const g = Array.from(gArr, v => Math.max(-99, Math.min(99, Math.round((v / norm) * 200))));
    return { r: +ratio.toFixed(2), p, c, g };
  }
  // how well a species fits the answers: one point per answered question that fits; "out" = not known from the chosen river system
  function findScore(id, q) {
    const t = FIND_TRAIT[id] || ['', '', '', ''], sp = SPECIES.find(x => x.id === id) || {}; let n = 0, m = 0, out = false, rd = 0; const why = [];
    const add = (k, ok) => { m++; if (ok) n++; why.push([k, ok]); };
    // body proportion read from the photo against the species' own (measured body depth where there is one)
    if (q.ratio) { const r0 = findRatioOf(id); rd = r0 ? Math.abs(Math.log(q.ratio / r0)) : 9; add('ratio', rd < Math.log(1.3)); }
    if (q.pat) add('pat', t[1].includes(q.pat));
    if (q.col) { const ts = findTonesOf(id); add('col', !ts || ts.includes(q.col)); }
    if (q.barb) add('barb', t[0].includes(q.barb));
    if (q.size) { const z = FIND_SIZE[id] || sp.sizeCm || 10, lo = { s: 0, m: 5.4, l: 10.8 }[q.size], hi = { s: 15, m: 30, l: 999 }[q.size]; add('size', z >= lo && z <= hi); }
    if (q.hab) add('hab', t[2].includes(q.hab));
    if (q.fin) add('fin', FIND_WARMFIN.includes(id));
    if (q.sys) { const ok = !t[3] || t[3].includes(q.sys); add('sys', ok); if (!ok) out = true; }
    const sim = (q.sig && FIND_REAL_SIG[id]) ? findRealSim(q.sig, FIND_REAL_SIG[id]) : null;
    return { n, m, out, why, rd, sim };
  }
  // order of the list. Without a photo every answer counts the same. With one, how alike the whole fish looks leads, and what the
  // analysis read by itself (a pattern or colour is easily misread) weighs far less than an answer the visitor chose
  function findRank(r, auto = {}) {
    if (r.sim == null) return r.n;
    const W = { ratio: 1, fin: 0.5, pat: auto.pat ? 0.3 : 1.5, col: auto.col ? 0.5 : 1.5 };
    return r.why.reduce((a, [k, ok]) => a + (ok ? W[k] ?? 1.5 : 0), 0) + r.sim / 20;
  }
  const FIND_WHY = { ratio: () => L('체형', 'Shape', '体形'), pat: () => L('무늬', 'Pattern', '模様'), col: () => L('몸 색', 'Colour', '体色'), barb: () => L('수염', 'Barbels', 'ひげ'), size: () => L('크기', 'Size', '大きさ'), fin: () => L('지느러미 색', 'Fin colour', 'ひれの色'), hab: () => L('잡은 곳', 'Habitat', '場所'), sys: () => L('수계', 'River', '水系') };
  // ---- photo analysis on the device: perceptual CIE Lab multi-cluster background separation, Sobel edge support,
  // glare hole-filling, mini-GrabCut box segmentation, and bounded white-balance normalization.
  // Works offline at 0 server cost; the photo never leaves the device.
  const _SRGB_LIN = Float32Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  function rgbToLab(r, g, b) {
    const rl = _SRGB_LIN[r | 0], gl = _SRGB_LIN[g | 0], bl = _SRGB_LIN[b | 0];
    let x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
    let y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750);
    let z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;
    const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  // Two ways of telling the fish from what is behind it: by the few average colours around the edge (exact on a tray or a hand, and for a small fish
  // anywhere in the picture), or by which colours turn up where (gravel, leaves, nets). The one whose patch stands out more from the rest is kept
  function findAnalyze(src0, box, loose) {
    // a phone photo is thousands of pixels wide and is read several times over: it is shrunk once here, not once per reading (everything below works in 0…1 of the photo, so nothing else changes)
    let src = src0; try { const w0 = src0.naturalWidth || src0.width, h0 = src0.naturalHeight || src0.height, k = 960 / Math.max(w0, h0);
      if (k < 0.8) { const sc = document.createElement('canvas'); sc.width = Math.max(8, Math.round(w0 * k)); sc.height = Math.max(8, Math.round(h0 * k)); sc.getContext('2d').drawImage(src0, 0, 0, sc.width, sc.height); src = sc; } } catch (_) { src = src0; }
    try { return findAnalyze0(src, box, loose); } finally { findReadMemo = {}; } }
  function findAnalyze0(src, box, loose) {
    const a = findRead(src, box, loose, false); if (box && box.a) return a;
    if (!box) {   // no frame from the visitor: several ways of telling fish from background each offer their most fish-like patch, and the best of them is taken
      let pick = a.ok ? a : null;
      for (const mode of [true, 1, 2, 3, 4]) { let r = null; try { r = findRead(src, null, loose, mode); } catch (_) {} if (r && r.ok && r.sig && (!pick || worthOf(r) > worthOf(pick))) pick = r; }
      // a patch that is not much like a fish (an empty tray, a palm, a stone) is not passed off as one
      if (!pick || !pick.sig || worthOf(pick) < 0.3) return { ok: false, why: pick ? 'unlike' : a.why, ratio: pick && pick.ratio, leak: pick && pick.leak, fish: pick && pick.fish, bb: pick && pick.bb };
      // the patch found is often only part of the fish (the flank without head or tail): look again inside a frame set a little wider around it,
      // as if the visitor had drawn it, and take that reading when it holds a whole fish around the same spot
      if (pick.bb) { const w = pick.bb.x1 - pick.bb.x0, h = pick.bb.y1 - pick.bb.y0, m = 0.22 * Math.max(w, h) + 0.08 * Math.min(w, h), wide = { x0: Math.max(0, pick.bb.x0 - m), y0: Math.max(0, pick.bb.y0 - m), x1: Math.min(1, pick.bb.x1 + m), y1: Math.min(1, pick.bb.y1 + m) };
        let r = null; try { r = findRead(src, wide, true, false); } catch (_) {}
        if (r && r.ok && !r.byBox && r.sig && r.fit) { const f = r.fit, cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2, W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height, hw = (f.x1 - f.x0) / 2 * W0, hh = (f.y1 - f.y0) / 2 * H0, c = Math.abs(Math.cos(f.a || 0)), s = Math.abs(Math.sin(f.a || 0)), ex = (hw * c + hh * s) / W0, ey = (hw * s + hh * c) / H0;
          const bb = { x0: Math.max(0, cx - ex), y0: Math.max(0, cy - ey), x1: Math.min(1, cx + ex), y1: Math.min(1, cy + ey) }, ar = (q) => (q.x1 - q.x0) * (q.y1 - q.y0), ix = Math.max(0, Math.min(bb.x1, pick.bb.x1) - Math.max(bb.x0, pick.bb.x0)) * Math.max(0, Math.min(bb.y1, pick.bb.y1) - Math.max(bb.y0, pick.bb.y0));
          if (ix > 0.6 * ar(pick.bb) && ar(bb) < 4 * ar(pick.bb)) pick = { ...r, box: false, bb, fish: pick.fish, wider: true }; } }
      return { ...pick, busy: pick.leak > 0.5 };
    }
    let t = null; try { t = findRead(src, box, loose, true); } catch (_) {}
    if (!t || !t.ok || !t.tex || !t.sig) return a;
    // a true outline also looks like one of the known fish: that counts as well as standing out
    const worth = (r) => Math.max(...Object.values(FIND_REAL_SIG).map(ref => findRealSim(r.sig, ref) || 0)) / 100 - 0.12 * Math.min(3, r.leak);
    const pick = !a.ok || a.leak == null || !a.sig || worth(t) > worth(a) ? t : a;
    return { ...pick, busy: pick.leak > 0.5 };
  }
  // how fish-like a patch found without a frame is: its shape score, less for colours that also cover much of the rest of the picture
  const worthOf = (r) => (r.fish || 0) - 0.08 * Math.min(3, r.leak || 0);
  let findReadMemo = {};
  function findRead(src, box, loose, tex) {
    const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
    // a turned frame (fish photographed at a slant): the picture is turned back about the frame's centre, then measured as usual
    if (box && box.a) { try { const s = Math.min(1, 1200 / Math.max(W0, H0)), w = Math.max(8, Math.round(W0 * s)), h = Math.max(8, Math.round(H0 * s)), tc = document.createElement('canvas'); tc.width = w; tc.height = h;
      const t = tc.getContext('2d');
      // fill rotated canvas corners with sampled border tone instead of transparent black (0,0,0,0)
      try {
        const sc0 = document.createElement('canvas'); sc0.width = 16; sc0.height = 16;
        const gx = sc0.getContext('2d', { willReadFrequently: true }); gx.drawImage(src, 0, 0, 16, 16);
        const sd = gx.getImageData(0, 0, 16, 16).data;
        let rr = 0, gg = 0, bb = 0, nn = 0;
        for (let i = 0; i < 16; i++) for (const [x, y] of [[i, 0], [i, 15], [0, i], [15, i]]) { const p = (y * 16 + x) * 4; if (sd[p + 3] > 128) { rr += sd[p]; gg += sd[p + 1]; bb += sd[p + 2]; nn++; } }
        if (nn) { t.fillStyle = `rgb(${Math.round(rr / nn)},${Math.round(gg / nn)},${Math.round(bb / nn)})`; t.fillRect(0, 0, w, h); }
      } catch (_) {}
      const px = (box.x0 + box.x1) / 2 * w, py = (box.y0 + box.y1) / 2 * h; t.translate(px, py); t.rotate(-box.a); t.translate(-px, -py); t.drawImage(src, 0, 0, w, h);
      const ra = findAnalyze(tc, { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }, false), co = Math.cos(box.a), si = Math.sin(box.a);
      const ol = ra.ol ? ra.ol.map((v, k, o) => { const dx = (k % 2 ? o[k - 1] : v) * w - px, dy = (k % 2 ? v : o[k + 1]) * h - py; return +(k % 2 ? (py + dx * si + dy * co) / h : (px + dx * co - dy * si) / w).toFixed(4); }) : null;
      return { ...ra, bb: null, fit: null, ol }; } catch (_) { return { ok: false, box: true }; } }
    // a range marked by the visitor: only that part is looked at, with a little margin kept around it so the background right next to the fish can be sampled
    let X0 = 0, Y0 = 0, CW = W0, CH = H0;
    if (box) { const bw = (box.x1 - box.x0) * W0, bh = (box.y1 - box.y0) * H0, m = 0.08 * Math.max(bw, bh) + 0.1 * Math.min(bw, bh);
      X0 = Math.max(0, box.x0 * W0 - m); Y0 = Math.max(0, box.y0 * H0 - m); CW = Math.min(W0, box.x1 * W0 + m) - X0; CH = Math.min(H0, box.y1 * H0 + m) - Y0; if (!(CW > 4 && CH > 4)) return { ok: false, why: 'box', box: true }; }
    const sc = 160 / Math.max(CW, CH), W = Math.max(8, Math.round(CW * sc)), H = Math.max(8, Math.round(CH * sc));
    const bx = box ? { x0: (box.x0 * W0 - X0) * W / CW, x1: (box.x1 * W0 - X0) * W / CW, y0: (box.y0 * H0 - Y0) * H / CH, y1: (box.y1 * H0 - Y0) * H / CH } : null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
    // the same part of the same picture is read several ways in a row (no frame: six times): its pixels and their Lab values are worked out once
    const mk = [X0, Y0, CW, CH, W, H].join(), memo = findReadMemo.src === src && findReadMemo.key === mk ? findReadMemo : null;
    let d; if (memo) d = memo.d; else { try { cx.drawImage(src, X0, Y0, CW, CH, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; } }
    const N = W * H;
    // the edge of the patch taken as the fish, as points on the whole photo (0…1), for drawing it over the picture: the farthest pixel in each of 56 directions from the middle, lightly smoothed
    function outlineOf(fp) {
      const n = fp.length; if (n < 12) return null; let mx = 0, my = 0; for (let k = 0; k < n; k++) { mx += fp[k] % W; my += (fp[k] / W) | 0; } mx /= n; my /= n;
      const K = 56, far = new Float32Array(K); for (let k = 0; k < n; k++) { const x = fp[k] % W - mx, y = ((fp[k] / W) | 0) - my, r = Math.hypot(x, y), a = Math.round((Math.atan2(y, x) / (2 * Math.PI) + 1) * K) % K; if (r > far[a]) far[a] = r; }
      for (let a = 0; a < K; a++) if (!far[a]) far[a] = Math.max(far[(a + K - 1) % K], far[(a + 1) % K]);
      const out = []; for (let a = 0; a < K; a++) { const r = 0.25 * far[(a + K - 1) % K] + 0.5 * far[a] + 0.25 * far[(a + 1) % K] + 0.8, t = a / K * 2 * Math.PI;
        out.push(+Math.max(0, Math.min(1, (X0 + (mx + 0.5 + r * Math.cos(t)) * CW / W) / W0)).toFixed(4), +Math.max(0, Math.min(1, (Y0 + (my + 0.5 + r * Math.sin(t)) * CH / H) / H0)).toFixed(4)); }
      return out; }
    // precompute perceptual CIE L*a*b* buffers so shadows/glare on wet water & trays do not confound chromatic separation
    const pL = memo ? memo.pL : new Float32Array(N), pA = memo ? memo.pA : new Float32Array(N), pB = memo ? memo.pB : new Float32Array(N);
    if (!memo) { for (let i = 0; i < N; i++) {
      const lab = rgbToLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      pL[i] = lab[0]; pA[i] = lab[1]; pB[i] = lab[2];
    } findReadMemo = { src, key: mk, d, pL, pA, pB }; }
    const labDist = (i, c) => { const l = (pL[i] - c[0]) * 0.78, a2 = (pA[i] - c[1]) * 1.28, b2 = (pB[i] - c[2]) * 1.28; return Math.sqrt(l * l + a2 * a2 + b2 * b2); };   // not Math.hypot: it is called for every pixel and cluster, and hypot is several times slower
    const labDist2 = (c1, c2) => Math.hypot((c1[0] - c2[0]) * 0.78, (c1[1] - c2[1]) * 1.28, (c1[2] - c2[2]) * 1.28);
    const lum = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    // 3x3 Sobel gradient magnitude on perceptual L* to preserve crisp fin & flank boundaries
    const grad = new Float32Array(N);
    for (let y = 1; y < H - 1; y++) {
      const r0 = (y - 1) * W, r1 = y * W, r2 = (y + 1) * W;
      for (let x = 1; x < W - 1; x++) {
        const gx = -pL[r0 + x - 1] + pL[r0 + x + 1] - 2 * pL[r1 + x - 1] + 2 * pL[r1 + x + 1] - pL[r2 + x - 1] + pL[r2 + x + 1];
        const gy = -pL[r0 + x - 1] - 2 * pL[r0 + x] - pL[r0 + x + 1] + pL[r2 + x - 1] + 2 * pL[r2 + x] + pL[r2 + x + 1];
        grad[r1 + x] = Math.hypot(gx, gy) * 0.25;
      }
    }
    // flood-fill from box/frame boundary on background pixels to fill enclosed specular glare holes inside the fish silhouette
    const fillHoles = (m, xa, xb, ya, yb) => {
      const seen = new Uint8Array(N), st = new Int32Array(N); let sp = 0;
      const push = (i) => { if (!m[i] && !seen[i]) { seen[i] = 1; st[sp++] = i; } };
      for (let x = xa; x < xb; x++) { push(ya * W + x); push((yb - 1) * W + x); }
      for (let y = ya; y < yb; y++) { push(y * W + xa); push(y * W + (xb - 1)); }
      while (sp) {
        const i = st[--sp], x = i % W, y = (i / W) | 0;
        if (x > xa) push(i - 1);
        if (x + 1 < xb) push(i + 1);
        if (y > ya) push(i - W);
        if (y + 1 < yb) push(i + W);
      }
      for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
        const i = y * W + x;
        if (!m[i] && !seen[i]) m[i] = 1;
      }
    };
    // adaptive K<=4 border background clustering (k-means++ in CIE Lab): outer 6% rim + 4 corner spandrels outside the 88% ellipse
    // captures both a viewing-box rim/hand at the very edge AND the tray/water right around the fish
    const mg = Math.max(2, Math.round(Math.min(W, H) * 0.06)), edge = [];
    const rxE = W * 0.44, ryE = H * 0.44, cxE = W * 0.5, cyE = H * 0.5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ex = (x + 0.5 - cxE) / rxE, ey = (y + 0.5 - cyE) / ryE;
      if (x < mg || y < mg || x >= W - mg || y >= H - mg || ex * ex + ey * ey > 1) edge.push(y * W + x);
    }
    let lo = edge[0], hi = edge[0];
    edge.forEach(i => { if (pL[i] < pL[lo]) lo = i; if (pL[i] > pL[hi]) hi = i; });
    let C = [[pL[lo], pA[lo], pB[lo]]];
    if (labDist(hi, C[0]) > 8) C.push([pL[hi], pA[hi], pB[hi]]);
    while (C.length < 4) {
      let farI = -1, farD = 0;
      for (let e = 0; e < edge.length; e++) {
        const i = edge[e]; let md = 1e9;
        for (let k = 0; k < C.length; k++) { const dd = labDist(i, C[k]); if (dd < md) md = dd; }
        if (md > farD) { farD = md; farI = i; }
      }
      if (farI < 0 || farD < 12) break;
      C.push([pL[farI], pA[farI], pB[farI]]);
    }
    const K = C.length;
    let spread = new Array(K).fill(0), Crgb = C.map(() => [128, 128, 128]);
    for (let it = 0; it < 6; it++) {
      const sum = Array.from({ length: K }, () => [0, 0, 0, 0, 0, 0, 0, 0]);
      edge.forEach(i => {
        let bk = 0, bd = 1e9;
        for (let k = 0; k < K; k++) { const dd = labDist(i, C[k]); if (dd < bd) { bd = dd; bk = k; } }
        const q = sum[bk];
        q[0] += pL[i]; q[1] += pA[i]; q[2] += pB[i]; q[3]++; q[4] += bd;
        q[5] += d[i * 4]; q[6] += d[i * 4 + 1]; q[7] += d[i * 4 + 2];
      });
      C = C.map((c, k) => sum[k][3] ? [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]] : c);
      Crgb = Crgb.map((c, k) => sum[k][3] ? [sum[k][5] / sum[k][3], sum[k][6] / sum[k][3], sum[k][7] / sum[k][3]] : c);
      spread = sum.map(q => q[3] ? q[4] / q[3] : 0);
    }
    const thr = spread.map(v => Math.max(11.5, Math.min(28, v * 2.85)));
    // bounded white-balance gain inferred only when a bright near-neutral background cluster (tray / viewing box / overcast water) exists
    let wb = [1, 1, 1];
    {
      let bestL = -1, bestRgb = null;
      for (let k = 0; k < K; k++) {
        const chroma = Math.hypot(C[k][1], C[k][2]);
        if (C[k][0] >= 60 && chroma < 16 && C[k][0] > bestL) { bestL = C[k][0]; bestRgb = Crgb[k]; }
      }
      if (bestRgb) {
        const avg = (bestRgb[0] + bestRgb[1] + bestRgb[2]) / 3;
        if (avg > 40) wb = bestRgb.map(v => Math.max(0.84, Math.min(1.18, avg / Math.max(1, v))));
      }
    }
    const isBgPix = (i, mult = 1) => {
      for (let k = 0; k < K; k++) if (labDist(i, C[k]) <= thr[k] * mult) return true;
      return false;
    };
    // mini-GrabCut in Lab space inside a user-marked frame: 2 foreground clusters (dorsal + belly) vs 2 background clusters (palm/rim/shadow) + gentle spatial prior
    const segBox = () => {
      const xa = Math.max(0, Math.floor(bx.x0)), xb = Math.min(W, Math.ceil(bx.x1)), ya = Math.max(0, Math.floor(bx.y0)), yb = Math.min(H, Math.ceil(bx.y1)), bw = xb - xa, bh = yb - ya;
      if (bw < 8 || bh < 8) return null;
      const xm = (xa + xb) / 2, ym = (ya + yb) / 2, rim = [], mid = [], px = [];
      for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
        const i = y * W + x, ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2);
        px.push(i);
        if (Math.abs(ex) > 0.86 || Math.abs(ey) > 0.92) rim.push(i);
        else if (ex * ex + ey * ey < 0.16) mid.push(i);
      }
      if (mid.length < 4 || rim.length < 4) return null;
      const twoSeeds = (arr) => {
        let loI = arr[0], hiI = arr[0];
        arr.forEach(i => { if (pL[i] < pL[loI]) loI = i; if (pL[i] > pL[hiI]) hiI = i; });
        const s0 = [pL[loI], pA[loI], pB[loI]], s1 = [pL[hiI], pA[hiI], pB[hiI]];
        return labDist2(s0, s1) > 10 ? [s0, s1] : [s0];
      };
      let F = twoSeeds(mid), B = twoSeeds(rim);
      const minPair = Math.min(...F.flatMap(fc => B.map(bc => labDist2(fc, bc))));
      const avgMid = mid.reduce((a, i) => [a[0] + pL[i], a[1] + pA[i], a[2] + pB[i]], [0, 0, 0]).map(v => v / mid.length);
      const avgRim = rim.reduce((a, i) => [a[0] + pL[i], a[1] + pA[i], a[2] + pB[i]], [0, 0, 0]).map(v => v / rim.length);
      if (Math.max(minPair, labDist2(avgMid, avgRim)) < 11) return null;
      const m2 = new Uint8Array(N);
      let bRgb = [128, 128, 128];
      for (let it = 0; it < 6; it++) {
        const sf = F.map(() => [0, 0, 0, 0]), sb = B.map(() => [0, 0, 0, 0]), bgRgbSum = [0, 0, 0, 0];
        px.forEach(i => {
          const x = i % W, y = (i / W) | 0, ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2), r2 = ex * ex + ey * ey;
          let df = 1e9, fi = 0; for (let k = 0; k < F.length; k++) { const dd = labDist(i, F[k]); if (dd < df) { df = dd; fi = k; } }
          let db = 1e9, bi = 0; for (let k = 0; k < B.length; k++) { const dd = labDist(i, B[k]); if (dd < db) { db = dd; bi = k; } }
          // soft spatial prior: outer rim favours background, core favours fish; strong Sobel edges slightly reinforce foreground
          const prior = (Math.abs(ex) > 0.88 || Math.abs(ey) > 0.92) ? 3.5 : (r2 < 0.2 ? -2.2 : 0);
          const isFg = (df + prior - Math.min(2.5, grad[i] * 0.06)) < db;
          m2[i] = isFg ? 1 : 0;
          const q = isFg ? sf[fi] : sb[bi];
          q[0] += pL[i]; q[1] += pA[i]; q[2] += pB[i]; q[3]++;
          if (!isFg) { bgRgbSum[0] += d[i * 4]; bgRgbSum[1] += d[i * 4 + 1]; bgRgbSum[2] += d[i * 4 + 2]; bgRgbSum[3]++; }
        });
        F = F.map((c, k) => sf[k][3] ? [sf[k][0] / sf[k][3], sf[k][1] / sf[k][3], sf[k][2] / sf[k][3]] : c);
        B = B.map((c, k) => sb[k][3] ? [sb[k][0] / sb[k][3], sb[k][1] / sb[k][3], sb[k][2] / sb[k][3]] : c);
        if (bgRgbSum[3]) bRgb = [bgRgbSum[0] / bgRgbSum[3], bgRgbSum[1] / bgRgbSum[3], bgRgbSum[2] / bgRgbSum[3]];
      }
      fillHoles(m2, xa, xb, ya, yb);
      // the patch of fish colour that holds the frame's centre
      const lab2 = new Uint8Array(N), st = []; let n = 0; const c0 = (Math.round(ym) * W + Math.round(xm)); let seed = -1;
      for (let rr = 0; rr < 6 && seed < 0; rr++) for (let dy = -rr; dy <= rr && seed < 0; dy++) for (let dx = -rr; dx <= rr; dx++) { const i = c0 + dy * W + dx; if (i >= 0 && i < N && m2[i]) { seed = i; break; } }
      if (seed < 0) return null; st.push(seed); lab2[seed] = 1;
      while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; n++;
        [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([x2, y2]) => { if (x2 < xa || x2 >= xb || y2 < ya || y2 >= yb) return; const j = y2 * W + x2; if (m2[j] && !lab2[j]) { lab2[j] = 1; st.push(j); } }); }
      if (n < bw * bh * 0.15 || n > bw * bh * 0.85) return null;
      let mx2 = 0, my2 = 0; px.forEach(i => { if (lab2[i]) { mx2 += i % W; my2 += (i / W) | 0; } }); mx2 /= n; my2 /= n;
      let sxx = 0, syy = 0, sxy = 0; px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; sxx += x * x; syy += y * y; sxy += x * y; } });
      const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(n), vs = new Float32Array(n), ls = new Float32Array(n), ci = []; let k = 0;
      px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; } });
      const pc = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
      const u0 = pc(us, 0.015), u1 = pc(us, 0.985), v0 = pc(vs, 0.03), v1 = pc(vs, 0.97), len = u1 - u0, dep = v1 - v0;
      if (!(len > 6 && dep > 2)) return null;
      const ratio = len / dep, fill = n / (Math.PI / 4 * len * dep);
      if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.3 || len < 0.6 * Math.max(bw, bh)) return null;
      k = 0; const vm2 = (v0 + v1) / 2; px.forEach(i => { if (lab2[i]) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); } });
      const col = findBodyCol(d, ci, wb), fp = []; px.forEach(i => { if (lab2[i]) fp.push(i); });
      const sig = extractPhotoSig(fp, us, vs, pL, pA, pB, u0, len, v0, dep, ratio);
      return { ok: true, ratio, ...findPattern(us, vs, ls, n, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, [bRgb], col), sig, box: true, bySeg: true, leak: leakOf(fp), ol: outlineOf(fp) };
    };
    // when the outline cannot be told apart inside a marked range, the range itself is taken for the fish: its long side over its short side, pattern from the oval inside it
    const byBox = (r) => { if (!bx) return r;
      const bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0, hz = bw >= bh, L2 = hz ? bw : bh, D2 = hz ? bh : bw, ratio = L2 / D2;
      if (!(ratio >= 1.5 && ratio <= 13) || D2 < 3) return { ok: false, why: 'box', box: true };
      const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2; let us = [], vs = [], ls = [], ci = [];
      const pick = (skipBg) => { us = []; vs = []; ls = []; ci = [];
        for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
          const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
          const i = y * W + x; if (skipBg && isBgPix(i, 0.65)) continue;
          us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(i));
          if (ex * ex + ey * ey < 0.3) ci.push(i); } return us.length; };
      const all = pick(false); if (pick(true) < all * 0.45) pick(false);   // keep the background colour out unless that leaves too little
      const col = findBodyCol(d, ci, wb);
      const seg = segBox(); if (seg) return seg;
      // the oval alone cannot tell spots from a hand or a shine showing round the fish, so a spotted reading is not used here
      const pt = findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2); if (pt.pat === 'd') pt.pat = null;
      return { ok: true, ratio, ...pt, col, tone: findTone(col), box: true, byBox: true }; };
    // how much of the rest of the picture wears the colours of the patch taken for the fish, against the patch's own size: one stone among many scores high, a fish low
    const leakOf = (fp) => {
      const inM = new Uint8Array(N); fp.forEach(i => { inM[i] = 1; });
      const key = (i) => (Math.min(11, Math.max(0, pL[i] / 9 | 0)) * 18 + Math.min(17, Math.max(0, pA[i] / 6 + 9 | 0))) * 18 + Math.min(17, Math.max(0, pB[i] / 6 + 9 | 0)), hf = new Float32Array(12 * 324), hb = new Float32Array(12 * 324), nb = N - fp.length;
      for (let i = 0; i < N; i++) (inM[i] ? hf : hb)[key(i)]++;
      let out = 0; for (let i = 0; i < N; i++) { const k = key(i); if (!inM[i] && hf[k] / fp.length > hb[k] / nb) out++; }
      return +(out / fp.length).toFixed(3);
    };
    // gravel, leaves, nets: a few average colours cannot describe such a background. Here every pixel is asked how often its colour turns up
    // around the edge of the picture against how often it does in the middle, and its neighbours vote with it
    const blur = (a, rad) => { const t = new Float32Array(N), o = new Float32Array(N);
      for (let y = 0; y < H; y++) { let q = 0, n = 0; for (let x = -rad; x < W; x++) { if (x + rad < W) { q += a[y * W + x + rad]; n++; } if (x - rad - 1 >= 0) { q -= a[y * W + x - rad - 1]; n--; } if (x >= 0) t[y * W + x] = q / n; } }
      for (let x = 0; x < W; x++) { let q = 0, n = 0; for (let y = -rad; y < H; y++) { if (y + rad < H) { q += t[(y + rad) * W + x]; n++; } if (y - rad - 1 >= 0) { q -= t[(y - rad - 1) * W + x]; n--; } if (y >= 0) o[y * W + x] = q / n; } }
      return o; };
    const texMask = () => {
      const sL = blur(pL, 1), sA = blur(pA, 1), sB = blur(pB, 1), NL = 14, NC = 24, bin = new Int32Array(N), m = new Uint8Array(N), prior = new Float32Array(N), cl = (v, n) => Math.max(0, Math.min(n - 1, v | 0));
      const g = bx || { x0: 0, x1: W, y0: 0, y1: H }, gx = (g.x0 + g.x1) / 2, gy = (g.y0 + g.y1) / 2, gw = (g.x1 - g.x0) / 2, gh = (g.y1 - g.y0) / 2;
      const rim = new Uint8Array(N); edge.forEach(i => { rim[i] = 1; });
      for (let i = 0; i < N; i++) {
        bin[i] = (cl(sL[i] / 7.2, NL) * NC + cl(sA[i] / 4 + NC / 2, NC)) * NC + cl(sB[i] / 4 + NC / 2, NC);
        const x = i % W, y = (i / W) | 0, ex = (x + 0.5 - gx) / gw, ey = (y + 0.5 - gy) / gh, q = Math.sqrt(ex * ex + ey * ey);
        prior[i] = bx ? (Math.abs(ex) > 1 || Math.abs(ey) > 1 ? -6 : 0.9 - 1.3 * q) : 1.0 - 1.9 * q; m[i] = q < (bx ? 0.75 : 0.42) ? 1 : 0;
        if (bx) rim[i] = Math.abs(ex) > 1 || Math.abs(ey) > 1 || q > 1.15 ? 1 : 0;
      }
      const size = NL * NC * NC, soft = (h) => { const o = new Float32Array(size); for (let l = 0; l < NL; l++) for (let a = 0; a < NC; a++) for (let b = 0; b < NC; b++) { const v = h[(l * NC + a) * NC + b]; if (!v) continue;
        for (let dl = -1; dl <= 1; dl++) for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const l2 = l + dl, a2 = a + da, b2 = b + db; if (l2 < 0 || l2 >= NL || a2 < 0 || a2 >= NC || b2 < 0 || b2 >= NC) continue; o[(l2 * NC + a2) * NC + b2] += v * (dl ? 0.45 : 1) * (da ? 0.45 : 1) * (db ? 0.45 : 1); } } return o; };
      for (let it = 0; it < 6; it++) {
        const hf = new Float32Array(size), hb = new Float32Array(size); let nf = 0, nb = 0;
        for (let i = 0; i < N; i++) { if (m[i]) { hf[bin[i]]++; nf++; } else { const w = rim[i] ? 1 : 0.5; hb[bin[i]] += w; nb += w; } }
        if (nf < 40 || nb < 40) return m;
        const F = soft(hf), B = soft(hb), v = new Float32Array(N);
        for (let i = 0; i < N; i++) v[i] = Math.max(-3, Math.min(3, Math.log((F[bin[i]] / nf + 2e-4) / (B[bin[i]] / nb + 2e-4))));
        const q = blur(blur(v, it < 3 ? 3 : 2), it < 3 ? 2 : 1); for (let i = 0; i < N; i++) m[i] = q[i] + prior[i] * 0.55 > 0.15 ? 1 : 0;
      }
      return m;
    };
    // a fish in a tray, a box or a palm wears colours that are rare in the picture: every pixel is asked how seldom its colour turns up anywhere,
    // neighbours vote, and the rarest share of the picture (level: 1 = least, 4 = most) is kept as a mask of candidates
    const rareMask = (level) => {
      if (!findReadMemo.rq) {
      const sL = blur(pL, 1), sA = blur(pA, 1), sB = blur(pB, 1), NL = 12, NC = 20, size = NL * NC * NC, bin = new Int32Array(N), h = new Float32Array(size), cl = (v, n) => Math.max(0, Math.min(n - 1, v | 0));
      for (let i = 0; i < N; i++) { bin[i] = (cl(sL[i] / 8.4, NL) * NC + cl(sA[i] / 5 + NC / 2, NC)) * NC + cl(sB[i] / 5 + NC / 2, NC); h[bin[i]]++; }
      const o = new Float32Array(size);
      for (let l = 0; l < NL; l++) for (let a2 = 0; a2 < NC; a2++) for (let b2 = 0; b2 < NC; b2++) { const v = h[(l * NC + a2) * NC + b2]; if (!v) continue;
        for (let dl = -1; dl <= 1; dl++) for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const l3 = l + dl, a3 = a2 + da, b3 = b2 + db; if (l3 < 0 || l3 >= NL || a3 < 0 || a3 >= NC || b3 < 0 || b3 >= NC) continue; o[(l3 * NC + a3) * NC + b3] += v * (dl ? 0.5 : 1) * (da ? 0.5 : 1) * (db ? 0.5 : 1); } }
      const s = new Float32Array(N); for (let i = 0; i < N; i++) s[i] = -Math.log(o[bin[i]] / N + 1e-5);
      const q0 = blur(s, 2); findReadMemo.rq = q0; findReadMemo.rs = Float32Array.from(q0).sort(); }
      const q = findReadMemo.rq, sorted = findReadMemo.rs, cut = sorted[Math.min(N - 1, Math.round(N * (1 - [0.05, 0.1, 0.18, 0.3][level - 1])))], m = new Uint8Array(N);
      for (let i = 0; i < N; i++) m[i] = q[i] >= cut ? 1 : 0;
      return m;
    };
    // build initial foreground mask from K<=4 Lab border clusters + Sobel edge support on faint fins/flanks
    const rawMask = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      let minRatio = 1e9;
      for (let k = 0; k < K; k++) { const rr = labDist(i, C[k]) / thr[k]; if (rr < minRatio) minRatio = rr; }
      if (minRatio > 1 || (minRatio > 0.74 && grad[i] > 26)) rawMask[i] = 1;
    }
    if (bx) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < bx.x0 || x >= bx.x1 || y < bx.y0 || y >= bx.y1) rawMask[i] = 0; }
    // light speckle & 1px bridge pruning (<3 of 8 neighbours) so shadow threads snap without thinning slender loaches
    let mask = new Uint8Array(N);
    if (tex === true) mask = texMask();
    else if (tex) mask = rareMask(tex);
    else for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!rawMask[i]) continue;
      const nb = rawMask[i - 1] + rawMask[i + 1] + rawMask[i - W] + rawMask[i + W]
        + rawMask[i - W - 1] + rawMask[i - W + 1] + rawMask[i + W - 1] + rawMask[i + W + 1];
      if (nb >= 3) mask[i] = 1;
    }
    // fill enclosed interior holes caused by wet-scale specular glints matching bright background clusters
    fillHoles(mask, bx ? Math.max(0, Math.floor(bx.x0)) : 0, bx ? Math.min(W, Math.ceil(bx.x1)) : W, bx ? Math.max(0, Math.floor(bx.y0)) : 0, bx ? Math.min(H, Math.ceil(bx.y1)) : H);
    // which connected patch is the fish. With a frame from the visitor: the largest. Without one: every patch is judged for how fish-like it is
    // (a compact spindle, clear of the picture's edge, with a crisp outline, not tiny), so a ruler, a rim or a hand that is larger does not win
    const lab = new Int32Array(N), stack = new Int32Array(N); let best = 0, bestN = 0, cur = 0, bestS = -1, fish = 0;
    for (let i0 = 0; i0 < N; i0++) { if (!mask[i0] || lab[i0]) continue; cur++; let sp = 0, n = 0, qx = 0, qy = 0, qxx = 0, qyy = 0, qxy = 0, oe = 0, gs = 0, gn = 0; stack[sp++] = i0; lab[i0] = cur;
      while (sp) { const i = stack[--sp]; n++; const x = i % W, y = (i / W) | 0; qx += x; qy += y; qxx += x * x; qyy += y * y; qxy += x * y;
        if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) oe++;
        if ((x > 0 && !mask[i - 1]) || (x < W - 1 && !mask[i + 1]) || (i >= W && !mask[i - W]) || (i < N - W && !mask[i + W])) { gs += grad[i]; gn++; }
        if (x > 0 && mask[i - 1] && !lab[i - 1]) { lab[i - 1] = cur; stack[sp++] = i - 1; }
        if (x < W - 1 && mask[i + 1] && !lab[i + 1]) { lab[i + 1] = cur; stack[sp++] = i + 1; }
        if (i >= W && mask[i - W] && !lab[i - W]) { lab[i - W] = cur; stack[sp++] = i - W; }
        if (i < N - W && mask[i + W] && !lab[i + W]) { lab[i + W] = cur; stack[sp++] = i + W; } }
      if (bx) { if (n > bestN) { bestN = n; best = cur; } continue; }
      if (n < N * 0.004 || n > N * 0.8) continue;
      const cx0 = qx / n, cy0 = qy / n, vxx = qxx / n - cx0 * cx0, vyy = qyy / n - cy0 * cy0, vxy = qxy / n - cx0 * cy0, tr = vxx + vyy, df = Math.sqrt(Math.max(0, (vxx - vyy) * (vxx - vyy) / 4 + vxy * vxy)), l1 = tr / 2 + df, l2 = Math.max(0.05, tr / 2 - df);
      const rt = Math.sqrt(l1 / l2), fl = n / (4 * Math.PI * Math.sqrt(l1 * l2));
      const sR = rt < 1.5 ? 0 : rt < 2 ? (rt - 1.5) * 2 : rt <= 10 ? 1 : rt <= 16 ? 1 - (rt - 10) / 6 : 0, sF = Math.exp(-Math.pow((fl - 0.92) / 0.4, 2)), sE = Math.max(0, 1 - oe / (0.6 * Math.sqrt(n))),
        sN = 0.35 + 0.65 * Math.min(1, Math.sqrt(n / N) / 0.3), sG = 0.4 + 0.6 * Math.min(1, (gn ? gs / gn : 0) / 14), sC = 1 - 0.45 * Math.min(1, Math.hypot((cx0 + 0.5) / W - 0.5, (cy0 + 0.5) / H - 0.5) / 0.5);
      const sc0 = sR * sF * sE * sN * sG * sC;
      if (sc0 > bestS) { bestS = sc0; bestN = n; best = cur; } }
    if (!bx) fish = Math.max(0, bestS);
    if (bestN < N * (bx ? 0.015 : 0.004) || bestN > N * 0.8) return byBox({ ok: false, why: 'size', part: +(bestN / N).toFixed(3) });
    // its long axis, and how long it is for its depth
    let mx = 0, my = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { mx += i % W; my += (i / W) | 0; } mx /= bestN; my /= bestN;
    let sxx = 0, syy = 0, sxy = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; sxx += x * x; syy += y * y; sxy += x * y; }
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(bestN), vs = new Float32Array(bestN), ls = new Float32Array(bestN); let k = 0;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; }
    const pct = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
    const u0 = pct(us, 0.015), u1 = pct(us, 0.985), v0 = pct(vs, 0.03), v1 = pct(vs, 0.97), len = u1 - u0, dep = v1 - v0;
    if (!(len > 6 && dep > 2)) return byBox({ ok: false });
    const ratio = len / dep;
    // a frame the visitor fitted must be mostly filled by the fish; one just dropped on the photo by a touch may be loose
    if (bx && len < (loose ? 0.25 : 0.6) * Math.max(bx.x1 - bx.x0, bx.y1 - bx.y0)) return byBox({ ok: false });
    // is it fish-like? a compact spindle (fills most of its own ellipse), not cut off by the frame, neither round nor a thread
    let onEdge = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (bx ? (x < bx.x0 + 2 || y < bx.y0 + 2 || x >= bx.x1 - 2 || y >= bx.y1 - 2) : (x < 2 || y < 2 || x >= W - 2 || y >= H - 2)) onEdge++; }
    const fill = bestN / (Math.PI / 4 * len * dep);
    if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.45 || onEdge > Math.sqrt(bestN) * (bx ? 1.5 : 0.6)) return byBox({ ok: false, why: 'shape', ratio, fill: +fill.toFixed(2), onEdge });
    // with a frame set, the colour split anchored at the frame's centre (where the visitor put the fish) is the check: when they disagree a lot, a hand or shadow got joined to the outline
    if (bx && !tex) { const sg = segBox(); if (sg && Math.abs(Math.log(sg.ratio / ratio)) > Math.log(1.25)) return sg; }
    let bb = null; if (!bx) { let a0 = W, a1 = 0, b0 = H, b1 = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
      bb = { x0: Math.max(0, (a0 - 1) / W), y0: Math.max(0, (b0 - 1) / H), x1: Math.min(1, (a1 + 2) / W), y1: Math.min(1, (b1 + 2) / H) }; }
    // the frame that fits the fish found, turned along its long axis (used to place or tighten the yellow frame)
    const ta = Math.abs(th) < 0.07 ? 0 : th, fc = Math.cos(ta), fs = Math.sin(ta); let f0 = 1e9, f1 = -1e9, g0 = 1e9, g1 = -1e9;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my, u = x * fc + y * fs, v = -x * fs + y * fc; if (u < f0) f0 = u; if (u > f1) f1 = u; if (v < g0) g0 = v; if (v > g1) g1 = v; }
    const kx = CW / W, ky = CH / H, uc = (f0 + f1) / 2, vc = (g0 + g1) / 2, fx = X0 + (mx + 0.5 + uc * fc - vc * fs) * kx, fy = Y0 + (my + 0.5 + uc * fs + vc * fc) * ky, fw = ((f1 - f0) / 2 + 1.5) * kx, fh = ((g1 - g0) / 2 + 1.5) * ky;
    const fit = { x0: (fx - fw) / W0, y0: (fy - fh) / H0, x1: (fx + fw) / W0, y1: (fy + fh) / H0, ...(ta ? { a: ta } : {}) };
    // body colour: the middle of the flank (head, tail and fin edges left out), gently white-balanced against neutral background
    const ci = [], vm2 = (v0 + v1) / 2; k = 0;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); }
    const col = findBodyCol(d, ci, wb), fp = []; for (let i = 0; i < N; i++) if (lab[i] === best) fp.push(i);
    const sig = extractPhotoSig(fp, us, vs, pL, pA, pB, u0, len, v0, dep, ratio);
    return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, Crgb, col), sig, box: !!bx, bb, fit, leak: leakOf(fp), ol: outlineOf(fp), fish: +fish.toFixed(3), ...(tex === true ? { tex: true } : {}) };
  }
  // body colour in three plain words. A photo gets one word, and only when the reading is clear (light and white balance differ a lot);
  // a drawing gets every word it could pass for, so an in-between species is never counted as a miss.
  // the ground colour of the flank: the lighter half of the pixels, so dark bars, stripes and dots do not darken the reading
  function findBodyCol(d, idx, wb = [1, 1, 1]) {
    if (idx.length < 20) return null;
    const lu = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, med = idx.map(lu).sort((a, b) => a - b)[idx.length >> 1], c = [0, 0, 0, 0];
    idx.forEach(i => { if (lu(i) >= med) { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; c[3]++; } });
    return [
      Math.min(255, Math.round((c[0] / c[3]) * wb[0])),
      Math.min(255, Math.round((c[1] / c[3]) * wb[1])),
      Math.min(255, Math.round((c[2] / c[3]) * wb[2]))
    ];
  }
  function findHsl(c) {
    const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = r * 0.3 + g * 0.59 + b * 0.11, sat = mx ? (mx - mn) / mx : 0;
    let h = 0; if (mx > mn) { h = (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60; if (h < 0) h += 360; }
    return { h, sat, l, warm: h >= 10 && h <= 80 };
  }
  function findTone(c) {
    if (!c) return null;
    const { sat, l, warm } = findHsl(c);
    if (sat >= 0.33 && warm && l >= 60) return 'y';
    if (l < 90) return 'k';
    if (sat < 0.13 && l >= 120) return 's';
    return null;
  }
  function findToneSet(c) {
    if (!c) return '';
    const { sat, l, warm } = findHsl(c);
    return (sat < 0.17 && l >= 130 ? 's' : '') + (sat >= 0.27 && warm ? 'y' : '') + (l < 125 ? 'k' : '');
  }
  // strong orange or red on the fins (the rim of the outline, away from the middle of the body). Read only on a plain background that is not itself warm
  // (a palm or a wooden board is), and only when the body is not orange: then true or false; otherwise null (not read)
  function findWarmFin(d, idx, us, vs, u0, len, v0, dep, bgs, col) {
    if (!col || idx.length < 60 || bgs.some(c => { const { h, sat } = findHsl(c); return sat >= 0.15 && (h <= 60 || h >= 330); })) return null;
    { const { h, sat } = findHsl(col); if (sat >= 0.35 && (h <= 40 || h >= 340)) return null; }
    const warm = (i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx !== r || mx < 130 || (mx - mn) / mx < 0.5) return false; const hh = (g - b) / (mx - mn) * 60;   // golden brown (loaches, catfish) is left out: amber only when bright and vivid
      return hh >= -20 && (hh <= 30 || (hh <= 40 && mx >= 200 && (mx - mn) / mx >= 0.7)); };
    const vm = v0 + dep / 2; let cN = 0, cW = 0, fN = 0, fW = 0;
    idx.forEach((i, k) => { const u = (us[k] - u0) / len, v = Math.abs(vs[k] - vm) / dep, w = warm(i);
      if (u > 0.25 && u < 0.75 && v < 0.2) { cN++; if (w) cW++; } else if (v > 0.3 || u < 0.1 || u > 0.85) { fN++; if (w) fW++; } });
    if (cN < 20 || fN < 30 || cW > cN * 0.15) return null;
    return fW >= Math.max(6, fN * 0.03);
  }
  function findPattern(us, vs, ls0, bestN, u0, len, v0, dep) {
    const v1 = v0 + dep;
    // shine on the scales is the brightest part of a body: capping brightness there keeps a glint or reflection from reading as a pattern (dark marks are untouched)
    const cap = (() => { const t = Float32Array.from(ls0.slice ? ls0.slice(0, bestN) : ls0).sort(); return t[Math.round(0.7 * (t.length - 1))]; })(), ls = Float32Array.from(ls0, x => Math.min(x, cap));
    // pattern on the middle of the body (head, tail and fin edges left out): variation along the body = bars, across it = a stripe, patchy = dots
    const U = 22, V = 7, g = Array.from({ length: U }, () => new Float32Array(V)), gn = Array.from({ length: U }, () => new Float32Array(V)); let all = 0, alln = 0;
    const vm = (v0 + v1) / 2;
    for (let j = 0; j < bestN; j++) { const a = (us[j] - (u0 + len * 0.14)) / (len * 0.72), b = (vs[j] - (vm - dep * 0.3)) / (dep * 0.6); if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
      const iu = (a * U) | 0, iv = (b * V) | 0; g[iu][iv] += ls[j]; gn[iu][iv]++; all += ls[j]; alln++; }
    if (alln < 40) return { pat: null };
    const mean = all / alln; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) g[a][b] = gn[a][b] ? g[a][b] / gn[a][b] : mean;
    const col = Array.from({ length: U }, (_, a) => g[a].reduce((p, x) => p + x, 0) / V), row = Array.from({ length: V }, (_, b) => g.reduce((p, r) => p + r[b], 0) / U);
    const resid = (arr) => { const n = arr.length, xm = (n - 1) / 2, ym = arr.reduce((p, x) => p + x, 0) / n; let sxy2 = 0, sxx2 = 0; arr.forEach((y, x) => { sxy2 += (x - xm) * (y - ym); sxx2 += (x - xm) * (x - xm); }); const bb = sxy2 / sxx2; return arr.map((y, x) => y - ym - bb * (x - xm)); };
    const sd = (arr) => Math.sqrt(arr.reduce((p, x) => p + x * x, 0) / arr.length);
    const rc = resid(col), rr = resid(row); let flips = 0; for (let a = 1; a < U; a++) if (Math.sign(rc[a]) !== Math.sign(rc[a - 1]) && Math.abs(rc[a] - rc[a - 1]) > 3) flips++;
    const cell = []; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) cell.push(g[a][b] - col[a] - row[b] + mean);
    const sB = sd(rc), sS = sd(rr), sD = sd(cell);
    let acN = 0, acD = 0; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) { const c0 = cell[a * V + b]; acD += c0 * c0; if (a + 1 < U) acN += c0 * cell[(a + 1) * V + b]; if (b + 1 < V) acN += c0 * cell[a * V + b + 1]; }
    const ac = acD ? acN / acD / 2 : 0;
    const sk = (() => { const m3 = cell.reduce((p, x) => p + x * x * x, 0) / cell.length, s2 = sd(cell); return s2 ? m3 / (s2 * s2 * s2) : 0; })();   // below 0: a few strongly dark spots; above 0: a few strongly light patches (a shine)   // neighbour likeness of the leftover patchiness: about 0 for speckle, higher for real blotches
    // separate dark spots: real dots or blotches make several small dark clumps; a shine or shadow across the body makes one or two big ones
    let nDark = 0, bigDark = 0; { const sdv = sd(cell), seen = new Uint8Array(U * V), dk = (k) => cell[k] < -0.7 * sdv;
      for (let k0 = 0; k0 < U * V; k0++) { if (seen[k0] || !dk(k0)) continue; let n = 0; const st = [k0]; seen[k0] = 1;
        while (st.length) { const k = st.pop(), a = (k / V) | 0, b = k % V; n++;
          [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].forEach(([a2, b2]) => { if (a2 < 0 || a2 >= U || b2 < 0 || b2 >= V) return; const k2 = a2 * V + b2; if (!seen[k2] && dk(k2)) { seen[k2] = 1; st.push(k2); } }); }
        if (n <= U * V * 0.12) nDark++; else bigDark++; } }
    // only a clear reading is used; anything in between is left for the visitor to answer
    let pat = null;
    if (Math.max(sB, sS, sD) < 6) pat = 'n';
    else if (sB >= 9 && sB >= sS * 1.3 && sB >= sD * 0.9 && flips >= 4) pat = 'b';
    else if (sS >= 9 && sS >= sB * 1.3 && sS >= sD * 0.9) pat = 's';
    else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25 && ac >= 0.15 && nDark >= 4 && nDark > bigDark * 3) pat = 'd';
    return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips, ac: +ac.toFixed(2), nDark, bigDark, sk: +sk.toFixed(2) };
  }
  // how long each species is for its depth, measured once from its own drawing with the same routine
  const FIND_RATIO = {}, FIND_TONES = {};
  const findTonesOf = (id) => { findRatioOf(id); return FIND_TONES[id] || ''; };
  function labToRgb(L, a, b) {
    const fy = (L + 16) / 116, fx = a / 500 + fy, fz = fy - b / 200;
    const inv = (t) => (t > 0.206893034 ? t * t * t : (t - 16 / 116) / 7.787);
    const x = inv(fx) * 0.95047, y = inv(fy), z = inv(fz) * 1.08883;
    const toSrgb = (v) => {
      const c = Math.max(0, Math.min(1, v));
      return Math.round((c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255);
    };
    return [
      toSrgb(x * 3.2404542 - y * 1.5371385 - z * 0.4985314),
      toSrgb(-x * 0.9692660 + y * 1.8760108 + z * 0.0415560),
      toSrgb(x * 0.0556434 - y * 0.2040259 + z * 1.0572252)
    ];
  }
  function findRatioOf(id) {
    if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
    const real = FIND_REAL_SIG[id];
    if (real && Number.isFinite(real.r)) {
      if (real.c && real.c.length >= 6) {
        let ts = findToneSet(labToRgb(real.c[3], real.c[4], real.c[5]));
        if (real.c.length >= 9) {
          const blendTs = findToneSet(labToRgb(
            real.c[3] * 0.65 + real.c[6] * 0.35,
            real.c[4] * 0.65 + real.c[7] * 0.35,
            real.c[5] * 0.65 + real.c[8] * 0.35
          ));
          for (const ch of blendTs) if (!ts.includes(ch)) ts += ch;
        }
        FIND_TONES[id] = ts;
      }
      return (FIND_RATIO[id] = real.r);
    }
    let r = null;
    try { const sp = SPECIES.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 300, 190);
      x.save(); x.translate(150, 95); (SJ.drawFishIllustration || drawFishIllustration)(x, sp, 250, 150, 0); x.restore(); const a = findRead(c, null, false, false); if (a.ok) { r = a.ratio * 1.4; FIND_TONES[id] = findToneSet(a.col); }   // drawings show spread fins, which make them look about 1.4 times deeper than the body alone
      // better than the drawing: total length over body depth from the measured body depth (reference photos), with a little allowance for folded fins
      const profiles = SJ.FISH_PROFILES || (typeof FISH_PROFILES !== 'undefined' ? FISH_PROFILES : {});
      const pf = sp && sp.shape !== 'pleco' && profiles[sp.shape] ? Object.assign({}, profiles[sp.shape], sp.prof || {}) : null;
      if (pf && pf.depth && pf.tail !== 'sword') r = (1 + (pf.tailLen || 0.2) * 0.95) / (pf.depth * 1.08); } catch (_) {}
    return (FIND_RATIO[id] = r);
  }
  // =========================================================================
  // TAMEO (FIELD COLLECTING) EXTENSION DATA — Rivers, Look-alike Pairs, Legal Guide & Prep
  // =========================================================================
  const RIVER_INFO = {
    h: { name: () => L('한강·임진강', 'Han · Imjin', '漢江・臨津江'), warn: () => L('어름치(천연기념물)·황쏘가리(천연기념물)·한강납줄개·열목어·꾸구리·돌상어·가는돌고기·묵납자루 주의!', 'Watch for Hemibarbus mylodon, golden mandarin fish, Rhodeus pseudosericeus, lenok & Gobiobotia (protected).', 'オルムチ・黄金コウライケツギョ・ハンガンバラタナゴ等の保護種に注意！') },
    g: { name: () => L('금강·만경강', 'Geum · Mangyeong', '錦江・万頃江'), warn: () => L('감돌고기(I급)·미호종개(I급·천연기념물)·어름치·흰수마자(I급)·부안종개(II급)·꾸구리 주의!', 'Watch for Pseudopungtungia nigra (I), Cobitis choii (I), Gobiobotia naktongensis (I) & Iksookimia pumila.', 'カムドルコギ(I級)・ミホジョンゲ(I級)・フィンスマジャ(I級)に注意！') },
    n: { name: () => L('낙동강', 'Nakdong', '洛東江'), warn: () => L('꼬치동자개(I급)·얼룩새코미꾸리(I급)·흰수마자(I급)·여울마자(I급)·큰줄납자루(II급) 주의!', 'Watch for Pseudobagrus brevicorpus (I), Koreocobitis naktongensis (I) & Microphysogobio rapidus (I).', 'コチドンジャゲ(I級)・オルルクセコミクリ(I級)等の保護種に注意！') },
    s: { name: () => L('섬진강·영산강', 'Seomjin · Yeongsan', '蟾津江・栄山江'), warn: () => L('임실납자루(I급)·좀수수치(I급)·꺽저기(II급)·큰줄납자루(II급)·남방동사리(I급·거제) 주의!', 'Watch for Acheilognathus somjinensis, Coreoperca kawamebari & Kichulchoia brevifasciata.', 'イムシルナプチャル・コッチョギ・チョムススチ等の保護種に注意！') },
    e: { name: () => L('동해안 하천', 'East-coast streams', '東海岸の河川'), warn: () => L('가시고기·잔가시고기·열목어(II급)·버들가지(II급)·한둑중개(II급)·기수역 보호종 주의!', 'Watch for sticklebacks, lenok (II), Rhynchocypris semotilus (II) & freshwater sculpins.', 'トゲウオ類・コクチマス(II級)・ボドゥルガジ(II級)に注意！') }
  };

  const FIND_PAIRS = [
    {
      k: 'chub', title: () => L('갈겨니 vs 참갈겨니', 'Dark Chub vs Korean Chub', 'カワムツ系 2種比較'),
      a: { id: 'kr_dark_chub', pts: () => [L('눈 위쪽(홍채 상단)에 뚜렷한 붉은 반점', 'Clear red patch on upper iris', '目の上部に赤い斑点'), L('금강·낙동강·섬진강 등 남부 수계 중심', 'Geum, Nakdong & Seomjin basins', '錦江・洛東江・蟾津江中心'), L('수컷 산란기 배 쪽이 진한 주황·붉은빛', 'Deep orange-red belly in breeding males', '繁殖期のオスは腹が濃い橙赤色')] },
      b: { id: 'kr_korean_chub', pts: () => [L('눈 위쪽에 붉은 반점이 없음 (검은/회색)', 'No red patch on upper eye', '目の上部に赤い斑点なし'), L('한강 포함 전국 하천에 폭넓게 분포', 'Widespread nationwide incl. Han River', '漢江を含め全国に広く分布'), L('수컷 배가 연한 노란~주황빛, 지느러미 노란 기운', 'Yellowish belly & fins in breeding males', 'オスの腹やひれは黄色〜淡橙色')] }
    },
    {
      k: 'shiri', title: () => L('쉬리 vs 참쉬리', 'Shiri vs True Shiri', 'シリ vs チャムシュリ'),
      a: { id: 'kr_shiri', pts: () => [L('한강·금강·임진강·강원 동해안 수계', 'Han, Geum & east-coast streams', '漢江・錦江・東海岸水系'), L('꼬리지느러미에 가는 검은 띠가 여러 줄(3~4줄)', '3–4 thin dark bands on the tail fin', '尾びれに細い黒帯が複数（3〜4本）'), L('등·뒷지느러미 검은 띠가 비교적 굵음', 'Thicker dark bands on dorsal & anal fins', '背・しりびれの黒帯がやや太い')] },
      b: { id: 'kr_true_shiri', pts: () => [L('낙동강·섬진강·영산강 등 남부 수계 고유', 'Nakdong & Seomjin river systems', '洛東江・蟾津江など南部水系固有'), L('꼬리지느러미 검은 띠가 굵고 적음(2줄 내외)', 'Fewer (≈2) thicker dark bands on tail fin', '尾びれの黒帯は太く少なめ（2本前後）'), L('등·뒷지느러미 띠는 쉬리보다 가늘고 선명', 'Finer, sharper bands on dorsal & anal fins', '背・しりびれの帯はより細く鮮明')] }
    },
    {
      k: 'gudgeon', title: () => L('돌고기 vs 감돌고기(보호종)', 'Striped Gudgeon vs Black Shiner (Protected)', 'ムギツク vs カムドルコギ(保護)'),
      a: { id: 'kr_gudgeon', pts: () => [L('전국 하천 어디서나 흔한 일반종', 'Common nationwide', '全国の川に広く分布'), L('지느러미에 굵은 검은 띠가 없음 (연한 갈색)', 'No bold black bands on fins', 'ひれに太い黒帯なし'), L('주둥이에서 꼬리까지 검은 세로줄 1개', 'Single dark stripe from snout to tail', '吻から尾まで黒い縦帯1本')] },
      b: { protected: true, protId: 'prot_gamdol', grade: 'I', name: () => L('감돌고기 (멸종위기 I급)', 'Black Shiner (Endangered I)', 'カムドルコギ（絶滅危惧I級）'), pts: () => [L('등·꼬리·뒷지느러미에 뚜렷한 검은 띠 1~2줄', 'Bold black bands across dorsal, tail & anal fins', '背・尾・しりびれに明瞭な黒帯'), L('금강·만경강·웅천천 일부 여울에만 서식', 'Restricted to Geum/Mangyeong riffles', '錦江・万頃江の一部の瀬のみ'), L('🚨 법적 보호종 — 포획·사육 금지, 즉시 방생!', '🚨 Strictly protected — release immediately!', '🚨 法的保護種・採集飼育禁止、即放流！')] }
    },
    {
      k: 'loach', title: () => L('참종개 vs 미호종개(보호종)', 'Korean Spined Loach vs Miho Spine Loach', 'チャムジョンゲ vs ミホジョンゲ(保護)'),
      a: { id: 'kr_spined_loach', pts: () => [L('몸 옆에 세로로 긴 역삼각형 가로무늬 10여 개', '10+ tall inverted-triangle side bars', '体側に縦長の逆三角形の横斑が10個超'), L('자갈·돌 바닥이 섞인 여울에 주로 서식', 'Gravel & cobble riffles', '砂利や石の多い瀬に生息'), L('꼬리지느러미에 어두운 가로띠가 여러 줄', 'Multiple dark bars on the tail fin', '尾びれに暗い横帯が複数')] },
      b: { protected: true, protId: 'prot_miho', grade: 'I', name: () => L('미호종개 (I급 · 천연기념물)', 'Miho Spine Loach (I · Monument)', 'ミホジョンゲ（I級・天然記念物）'), pts: () => [L('고운 모래 바닥에 파고들며 몸 옆에 둥근 점줄', 'Burrows in fine sand; round dot row on side', '細かい砂に潜り体側に丸い黒点列'), L('금강 수계(미호천·지천 등) 극히 일부 서식', 'Only in parts of Geum River system', '錦江水系のごく一部のみ生息'), L('🚨 천연기념물 제454호 — 발견 즉시 방생!', '🚨 Natural Monument #454 — release at once!', '🚨 天然記念物・発見次第すぐ放流！')] }
    },
    {
      k: 'goby', title: () => L('밀어 vs 갈문망둑', 'Common Goby vs Rhinogobius', 'ヨシノボリ類 2種比較'),
      a: { id: 'kr_goby', pts: () => [L('눈 앞에서 주둥이로 붉은 갈색 V자 선이 뚜렷', 'Clear red-brown V-lines from eyes to snout', '目の前から吻へ赤褐色のV字線'), L('여울~중류 돌 바닥에서 매우 흔함', 'Very common on rocky riffles & mid-streams', '瀬〜中流の石底に非常に多い'), L('배지느러미가 둥근 빨판 형태', 'Pelvic fins fused into a round suction disc', '腹びれが丸い吸盤状')] },
      b: { id: 'kr_goby_rhinogobius', pts: () => [L('머리 전체에 갈색 구름·지렁이 무늬 퍼짐', 'Cloudy/worm-like brown marks across whole head', '頭全体に褐色の雲状模様'), L('아가미뚜껑 위 뒤쪽에 검은 점이 뚜렷', 'Distinct black spot at upper rear gill cover', 'えらぶた上後方に黒点'), L('하류·기수 가까운 느린 물과 돌 틈 선호', 'Lower/slow streams and coastal reaches', '下流・汽水近くの緩流を好む')] }
    },
    {
      k: 'cat', title: () => L('퉁가리 vs 자가사리', 'Torrent Catfish vs Southern Torrent Catfish', 'トゥンガリ vs ジャガサリ'),
      a: { id: 'kr_torrent_catfish', pts: () => [L('위턱과 아래턱 길이가 거의 같음', 'Upper and lower jaws roughly equal length', '上あごと下あごがほぼ同じ長さ'), L('한강·임진강·강원 동해안 하천 분포', 'Han, Imjin & Gangwon east-coast streams', '漢江・臨津江・江原道東海岸'), L('⚠️ 가슴지느러미 독가시 주의 (맨손 잡기 금지)', '⚠️ Painful pectoral spines — use a net', '⚠️ 胸びれのトゲに注意（素手NG）')] },
      b: { id: 'kr_south_torrent_catfish', pts: () => [L('위턱이 아래턱보다 눈에 띄게 길게 돌출', 'Upper jaw clearly longer than lower jaw', '上あごが下あごより長く突き出る'), L('금강·낙동강·섬진강·남부 하천 분포', 'Geum, Nakdong & Seomjin southern basins', '錦江・洛東江・蟾津江など南部'), L('🚨 금강·낙동강의 퉁사리(I급)와 혼동 주의!', '🚨 Do not confuse with Liobagrus obesus (I)!', '🚨 保護種トゥンサリ(I級)と混同注意！')] }
    },
    {
      k: 'perch', title: () => L('꺽지 vs 꺽저기(보호종)', 'Korean Perch vs Japanese Perch (Protected)', 'コクチ vs オヤニラミ(保護)'),
      a: { id: 'kr_mandarin', pts: () => [L('전국 하천 중·상류에 널리 분포 (일반종)', 'Widespread in mid–upper streams nationwide', '全国の川の中上流に広く分布'), L('15~20cm로 더 크고 입이 눈 뒤까지 찢어짐', 'Larger (15–20 cm); jaw reaches past eye', '15〜20cmと大きく口が目の後ろまで裂ける'), L('등·꼬리·뒷지느러미 가장자리에 노란 테두리 없음', 'No bright yellow margin on unpaired fins', '背・尾・しりびれ縁の鮮やかな黄帯なし')] },
      b: { protected: true, protId: 'prot_kkeokjeogi', grade: 'II', name: () => L('꺽저기 (멸종위기 II급)', 'Coreoperca kawamebari (II)', 'オヤニラミ韓国個体群（II級）'), pts: () => [L('탐진강·거제도·남해안 일부 하천 한정 서식', 'Restricted to Tamjin, Geoje & south coast', '耽津江・巨済島・南海岸の一部限定'), L('10cm 안팎으로 소형, 주둥이·턱이 더 짧음', 'Smaller (~10 cm) with shorter snout & jaw', '10cm前後と小型で口・吻が短い'), L('🚨 멸종위기 II급 — 남해안 채집 시 즉시 방생!', '🚨 Endangered Class II — release on the spot!', '🚨 絶滅危惧II級 — 発見次第すぐ放流！')] }
    }
  ];

  const PROTECTED_LIST = [
    { id: 'prot_gamdol', grade: 'I', photoQ: '감돌고기', lookKo: '돌고기', name: () => L('감돌고기', 'Black Shiner', 'カムドルコギ'), sci: 'Pseudopungtungia nigra', look: () => L('돌고기', 'Striped gudgeon', 'ムギツク'), sys: () => L('금강·만경강', 'Geum & Mangyeong', '錦江・万頃江'), key: () => L('등·꼬리·뒷지느러미에 굵은 검은 띠 1~2줄', 'Bold black bands on dorsal, tail & anal fins', '背・尾・しりびれに太い黒帯'),
      vis: { id: 'prot_gamdol', shape: 'danio', color: '#9c8353', finColor: '#e2d29b', _pat: 'pungtungia', _snout: 0.72, tr: { tailBands: 2, tailBandW: 1.9, finBands: 1, finBandW: 1.9, dorsalEdge: '#111827', analEdge: '#111827', fins: { dorsal: '#e5d8a8', tail: '#e5d8a8', anal: '#e5d8a8' } }, prof: { depth: 0.21, fore: 0.24, dorsal: 0.28, anal: 0.21, tailLen: 0.21 } } },
    { id: 'prot_miho', grade: 'I', photoQ: '미호종개', lookKo: '참종개·점줄종개', name: () => L('미호종개', 'Miho Spine Loach', 'ミホジョンゲ'), sci: 'Cobitis choii', look: () => L('참종개·점줄종개', 'Spined loaches', 'シマドジョウ類'), sys: () => L('금강(천연기념물 454호)', 'Geum River (Monument #454)', '錦江（天然記念物454号）'), key: () => L('고운 모래 서식, 몸 옆 둥근 점줄', 'Burrows in fine sand; round dot row along side', '細かい砂底に生息、体側に丸い黒点列'),
      vis: { id: 'prot_miho', shape: 'weatherloach', color: '#e8d7a4', finColor: '#dec88f', _pat: 'spotline', tr: { caudalSpot: true }, prof: { depth: 0.135 } } },
    { id: 'prot_white_gudgeon', grade: 'I', photoQ: '흰수마자', lookKo: '모래무지·돌마자', name: () => L('흰수마자', 'Nakdong White Gudgeon', 'フィンスマジャ'), sci: 'Gobiobotia naktongensis', look: () => L('모래무지·돌마자', 'Sand gudgeons', 'カマツカ類'), sys: () => L('한강·금강·낙동강 모래여울', 'Han, Geum & Nakdong sand riffles', '漢江・錦江・洛東江の砂瀬'), key: () => L('반투명 흰빛 몸, 긴 입수염 4쌍', 'Translucent pale body, 4 long pairs of barbels', '半透明の白い体、長い口ひげ4対'),
      vis: { id: 'prot_white_gudgeon', shape: 'gudgeon', color: '#e2e8f0', finColor: '#f1f5f9', _pat: 'dashline', _snout: 0.55, tr: { clearFins: true, eyeScale: 1.15 }, prof: { depth: 0.18, barbels: 'many' } } },
    { id: 'prot_kkochi', grade: 'I', photoQ: '꼬치동자개', lookKo: '동자개·눈동자개', name: () => L('꼬치동자개', 'Korean Stumpy Bullhead', 'コチドンジャゲ'), sci: 'Pseudobagrus brevicorpus', look: () => L('동자개·눈동자개', 'Bullhead catfishes', 'ギギ類'), sys: () => L('낙동강 상류', 'Upper Nakdong River', '洛東江上流'), key: () => L('10cm 이하 소형, 꼬리지느러미 끝이 둥금', 'Small (<10 cm) with rounded tail fin', '10cm以下の小型、尾びれ後縁が丸い'),
      vis: { id: 'prot_kkochi', shape: 'catfish', color: '#b89448', finColor: '#8c6d2c', _pat: 'saddles:3:0.25:0.1', tr: { eyeScale: 0.8 }, prof: { depth: 0.23, tail: 'round', tailLen: 0.17 } } },
    { id: 'prot_tungsari', grade: 'I', photoQ: '퉁사리', lookKo: '퉁가리·자가사리', name: () => L('퉁사리', 'Stout Torrent Catfish', 'トゥンサリ'), sci: 'Liobagrus obesus', look: () => L('퉁가리·자가사리', 'Torrent catfishes', 'アカザ類'), sys: () => L('금강·영산강·만경강', 'Geum, Yeongsan & Mangyeong', '錦江・栄山江・万頃江'), key: () => L('통통한 체형, 아래턱이 약간 길거나 같음', 'Plump body; lower jaw equal or slightly longer', 'ずんぐりした体形、下あごが同じかやや長い'),
      vis: { id: 'prot_tungsari', shape: 'catfish', color: '#9e6830', finColor: '#7a4d1e', _pat: '', tr: { eyeScale: 0.55, tailEdge: '#f3e1a6', dorsalEdge: '#f3e1a6' }, prof: { depth: 0.26, fore: 0.34, tail: 'round', tailLen: 0.16 } } },
    { id: 'prot_nakdong_loach', grade: 'I', photoQ: '얼룩새코미꾸리', lookKo: '새코미꾸리', name: () => L('얼룩새코미꾸리', 'Nakdong Nose Loach', 'オルルクセコミクリ'), sci: 'Koreocobitis naktongensis', look: () => L('새코미꾸리', 'Korean nose loach', 'セコミクリ'), sys: () => L('낙동강 중상류', 'Mid–upper Nakdong River', '洛東江中上流'), key: () => L('몸 옆 큰 갈색 반점이 뚜렷, 낙동강 고유', 'Large distinct brown side blotches; Nakdong endemic', '体側の大きな褐色斑が明瞭、洛東江固有'),
      vis: { id: 'prot_nakdong_loach', shape: 'weatherloach', color: '#c9a155', finColor: '#d9b56c', _pat: 'saddles:9:0.22', _snout: 0.5, tr: { barbelColor: '#d97706', finDots: true }, prof: { depth: 0.15 } } },
    { id: 'prot_nambang', grade: 'I', photoQ: '남방동사리', lookKo: '동사리·얼룩동사리', name: () => L('남방동사리', 'Dark Sleeper (Geoje)', 'ナンバンドンサリ'), sci: 'Odontobutis obscura', look: () => L('동사리·얼룩동사리', 'Korean sleepers', 'ドンコ類'), sys: () => L('거제도 하천', 'Geoje Island streams', '巨済島の河川'), key: () => L('거제도 한정 서식, 배지느러미 분리', 'Restricted to Geoje Island; separated pelvic fins', '巨済島限定生息、腹びれが左右分離'),
      vis: { id: 'prot_nambang', shape: 'sleeper', color: '#6e5838', finColor: '#8a714b', _pat: 'saddles:3:0.24:0.1', tr: { finDots: true, eye: 'stern' }, prof: { depth: 0.28 } } },
    { id: 'prot_yeoul', grade: 'I', photoQ: '여울마자', lookKo: '돌마자·배가사리', name: () => L('여울마자', 'Riffle Gudgeon', 'ヨウルマジャ'), sci: 'Microphysogobio rapidus', look: () => L('돌마자·배가사리', 'Small riffle gudgeons', 'カマツカ類'), sys: () => L('낙동강 수계 여울', 'Nakdong basin riffles', '洛東江水系の瀬'), key: () => L('빠른 자갈 여울, 옆줄 위 작은 점줄', 'Fast gravel riffles; fine dot line above lateral line', '速い砂利の瀬、側線上に小点列'),
      vis: { id: 'prot_yeoul', shape: 'gudgeon', color: '#c6ba92', finColor: '#d9d0ad', _pat: 'dashline', _snout: 0.4, tr: { eyeScale: 1.2, finDots: true }, prof: { depth: 0.19 } } },
    { id: 'prot_eoreumchi', grade: '천연', photoQ: '어름치', lookKo: '누치·참마자', name: () => L('어름치', 'Spotted Barbel', 'オルムチ'), sci: 'Hemibarbus mylodon', look: () => L('누치·참마자', 'Steed / Longnose barbel', 'ニゴイ・チャムマジャ'), sys: () => L('한강·금강(천연기념물 259호)', 'Han & Geum (Monument #259)', '漢江・錦江（天然記念物259号）'), key: () => L('몸과 지느러미에 검은 점줄 7~8열, 산란탑', '7–8 rows of black spots on body & fins; pebble nest', '体とひれに7〜8列の黒点、産卵塔を作る'),
      vis: { id: 'prot_eoreumchi', shape: 'gudgeon', color: '#cfd4ca', finColor: '#d8d8c4', _pat: 'spots_dark', _snout: 0.72, tr: { finDots: true, lips: true }, prof: { depth: 0.24, fore: 0.26 } } },
    { id: 'prot_gold_ssogari', grade: '천연', photoQ: '황쏘가리', lookKo: '쏘가리', name: () => L('황쏘가리', 'Golden Mandarin Fish', '黄金コウライケツギョ'), sci: 'Siniperca scherzeri (golden)', look: () => L('쏘가리', 'Mandarin fish', 'コウライケツギョ'), sys: () => L('한강(천연기념물 190호)', 'Han River (Monument #190)', '漢江（天然記念物190号）'), key: () => L('온몸이 선명한 황금색인 쏘가리 변이', 'Bright golden colour morph of mandarin fish', '全身が鮮やかな黄金色の変異個体'),
      vis: { id: 'prot_gold_ssogari', shape: 'perch', color: '#facc15', finColor: '#fde047', _pat: 'spots_dark', _snout: 0.8, tr: { finDots: true, iris: '#dc2626', fins: { dorsal: '#fde047', tail: '#fde047', anal: '#fde047', pelvic: '#fde047', pec: '#fde047' } }, prof: { depth: 0.3 } } },
    { id: 'prot_muknap', grade: 'II', photoQ: '묵납자루', lookKo: '칼납자루·납자루·줄납자루', name: () => L('묵납자루', 'Korean Dark Bitterling', 'ムクナプチャル'), sci: 'Acheilognathus signifer', look: () => L('칼납자루·납자루·줄납자루', 'Sword / Lanceolate / Striped bitterling', 'ヤリタナゴ類'), sys: () => L('한강·임진강', 'Han & Imjin rivers', '漢江・臨津江'), key: () => L('어두운 갈색 몸, 수컷 등지느러미 흰/검은 띠', 'Dark brown body; white & black band on male dorsal', '暗褐色の体、オスの背びれに白黒帯'),
      vis: { id: 'prot_muknap', shape: 'bitterling', color: '#665b46', finColor: '#4b4232', _pat: 'bitterling', tr: { dorsalEdge: '#f8fafc', analEdge: '#111827', upperIris: '#ef4444', fins: { dorsal: '#334155', anal: '#374151', tail: '#94a3b8' } }, prof: { depth: 0.38 } } },
    { id: 'prot_slender_gamdol', grade: 'II', photoQ: '가는돌고기', lookKo: '돌고기·쉬리', name: () => L('가는돌고기', 'Slender Black Shiner', 'カヌンドルコギ'), sci: 'Pseudopungtungia tenuicorpa', look: () => L('돌고기·쉬리', 'Striped gudgeon / Shiri', 'ムギツク・シリ'), sys: () => L('한강·임진강', 'Han & Imjin rivers', '漢江・臨津江'), key: () => L('돌고기보다 몸이 훨씬 가늘고 날씬함', 'Noticeably slimmer body than striped gudgeon', 'ムギツクよりはるかに細長い体型'),
      vis: { id: 'prot_slender_gamdol', shape: 'danio', color: '#b49f70', finColor: '#d8cca0', _pat: 'pungtungia', _snout: 0.78, tr: { finBands: 1, finBandW: 0.9, tailBands: 1, tailBandW: 1.0 }, prof: { depth: 0.165, fore: 0.2, tailLen: 0.22 } } },
    { id: 'prot_kkuguri', grade: 'II', photoQ: '꾸구리', lookKo: '모래무지·돌마자', name: () => L('꾸구리', 'Bighead Gudgeon', 'クグリ'), sci: 'Gobiobotia macrocephala', look: () => L('모래무지·돌마자', 'Bottom gudgeons', 'カマツカ類'), sys: () => L('한강·금강 여울', 'Han & Geum riffles', '漢江・錦江の瀬'), key: () => L('빛에 따라 세로로 변하는 고양이 눈 동공, 여울 자갈틈', 'Cat-like vertical eye pupil; hides in gravel riffles', '猫のような縦長瞳孔、瀬の砂利間に潜む'),
      vis: { id: 'prot_kkuguri', shape: 'gudgeon', color: '#bfa678', finColor: '#d4c398', _pat: 'saddles:7:0.15', _snout: 0.35, tr: { eyeScale: 1.35, iris: '#fef08a', finDots: true }, prof: { depth: 0.2, barbels: 'many' } } },
    { id: 'prot_dolsangeo', grade: 'II', photoQ: '돌상어', lookKo: '모래무지·꾸구리', name: () => L('돌상어', 'Shortbarbel Gudgeon', 'トルサンオ'), sci: 'Gobiobotia brevibarba', look: () => L('모래무지·꾸구리', 'Sand gudgeon / Bighead', 'カマツカ類'), sys: () => L('한강·금강·임진강 여울', 'Han, Geum & Imjin riffles', '漢江・錦江・臨津江の瀬'), key: () => L('입수염 4쌍이 짧고 등쪽에 어두운 안장무늬', '4 short barbel pairs and dark dorsal saddles in riffles', '短い口ひげ4対と背面の暗色鞍状斑'),
      vis: { id: 'prot_dolsangeo', shape: 'gudgeon', color: '#a89166', finColor: '#c8b68c', _pat: 'saddles:8:0.18', _snout: 0.4, tr: { finDots: true }, prof: { depth: 0.185, barbels: 'many' } } },
    { id: 'prot_kkeokjeogi', grade: 'II', photoQ: '꺽저기', lookKo: '꺽지', name: () => L('꺽저기', 'Japanese Perch (Korean pop.)', 'オヤニラミ（韓国個体群）'), sci: 'Coreoperca kawamebari', look: () => L('꺽지', 'Korean perch', 'コクチ'), sys: () => L('탐진강·거제·남해안', 'Tamjin, Geoje & south coast', '耽津江・巨済・南海岸'), key: () => L('꺽지보다 작고 턱이 짧음, 아가미 청록 반점', 'Smaller than Korean perch; blue-green gill-cover spot', 'コクチより小型で口が短く、えらぶたに青緑斑'),
      vis: { id: 'prot_kkeokjeogi', shape: 'perch', color: '#9c8652', finColor: '#bfa460', _pat: 'saddles:5:0.2', _snout: 0.55, tr: { gillSpot: '#06b6d4', dorsalEdge: '#fde047', finDots: true }, prof: { depth: 0.35 } } },
    { id: 'prot_lenok', grade: 'II', photoQ: '열목어', lookKo: '산천어·무지개송어', name: () => L('열목어', 'Lenok', 'コクチマス'), sci: 'Brachymystax lenok', look: () => L('산천어·무지개송어', 'Masu / Rainbow trout', 'ヤマメ・ニジマス'), sys: () => L('강원·경북 냉수 계곡', 'Cold mountain headwaters', '冷たい山間渓流'), key: () => L('등 뒤 기름지느러미 + 몸과 등에 자잘한 검은 반점', 'Adipose fin and dense fine dark speckles in icy streams', '脂びれがあり、体と背に細かい黒点が散る'),
      vis: { id: 'prot_lenok', shape: 'tetra', color: '#b59d74', finColor: '#d98a5b', _pat: 'spots_dark', _snout: 0.52, tr: { finDots: true, dorsalEdge: '#ef4444', fins: { tail: '#c47b50', anal: '#d98a5b', pelvic: '#d98a5b' } }, prof: { depth: 0.23, adipose: true, tail: 'fork', tailLen: 0.22 } } },
    { id: 'prot_beodeulgaji', grade: 'II', photoQ: '버들가지', lookKo: '버들치·버들개', name: () => L('버들가지', 'Korean Cold Minnow', 'ボドゥルガジ'), sci: 'Rhynchocypris semotilus', look: () => L('버들치·버들개', 'Chinese / Amur minnow', 'アブラハヤ類'), sys: () => L('강원 고성·동해안 북부 계곡', 'Northern Gangwon east streams', '江原道北部の東海岸渓流'), key: () => L('버들치와 흡사하나 등지느러미 앞 검은 무늬 뚜렷', 'Very like Chinese minnow; distinct dark mark at dorsal front', 'アブラハヤに似るが背びれ前部の黒斑が明瞭'),
      vis: { id: 'prot_beodeulgaji', shape: 'danio', color: '#a89464', finColor: '#c9bc92', _pat: 'dacespk', _snout: 0.45, tr: { eye: 'gentle', dorsalEdge: '#374151' }, prof: { depth: 0.24 } } },
    { id: 'prot_hangang_nap', grade: 'II', photoQ: '한강납줄개', lookKo: '떡납줄갱이·각시붕어', name: () => L('한강납줄개', 'Han River Bitterling', 'ハンガンバラタナゴ'), sci: 'Rhodeus pseudosericeus', look: () => L('떡납줄갱이·각시붕어', 'Common bitterlings', 'バラタナゴ類'), sys: () => L('한강·임진강 수계', 'Han & Imjin river basins', '漢江・臨津江水系'), key: () => L('납자루류 혼동 극심 — 한강 수계 불확실 시 즉시 방생', 'Very easily confused with common bitterlings — release if unsure', 'タナゴ類は混同しやすい — 漢江水系で迷ったら即放流'),
      vis: { id: 'prot_hangang_nap', shape: 'bitterling', color: '#b8c4c8', finColor: '#e67e68', _pat: 'bitterling', tr: { upperIris: '#ef4444', dorsalEdge: '#1f2937', analEdge: '#1f2937', fins: { dorsal: '#f08a72', anal: '#e06050' } }, prof: { depth: 0.42 } } },
    { id: 'prot_imsil_nap', grade: 'I', photoQ: '임실납자루', lookKo: '칼납자루·묵납자루', name: () => L('임실납자루', 'Seomjin Bitterling', 'イムシルナプチャル'), sci: 'Acheilognathus somjinensis', look: () => L('칼납자루·묵납자루', 'Sword / Dark bitterling', 'ヤリタナゴ類'), sys: () => L('섬진강 수계', 'Seomjin River basin', '蟾津江水系'), key: () => L('섬진강 고유종, 수컷 등·뒷지느러미 노란/검은 띠', 'Seomjin endemic; yellow & dark bands on male dorsal/anal fins', '蟾津江固有種、オスの背・しりびれに黄黒帯'),
      vis: { id: 'prot_imsil_nap', shape: 'bitterling', color: '#96845c', finColor: '#d99e42', _pat: 'bitterling', tr: { dorsalEdge: '#fde047', analEdge: '#1f2937', fins: { dorsal: '#b48a3e', anal: '#9c722c' } }, prof: { depth: 0.37 } } }
  ];
  const PROT_BY_ID = Object.fromEntries(PROTECTED_LIST.map(p => [p.id, p]));
  function findProtectedLookAlike(sid) {
    for (const p of FIND_PAIRS) {
      if (p.a.id === sid && p.b.protected) return { pair: p, prot: p.b };
      if (p.b.id === sid && p.a.protected) return { pair: p, prot: p.a };
    }
    const spObj = SPECIES.find(x => x.id === sid);
    const baseKo = ((spObj?.name?.ko) || '').replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, '').trim();
    if (baseKo) {
      const pr = PROTECTED_LIST.find(p => String(p.lookKo || '').split(/[·,\s/]+/).map(s => s.trim()).includes(baseKo));
      if (pr) return { pair: null, prot: pr };
    }
    return null;
  }
  const naturingPhotoUrl = (koName) => `https://www.naturing.net/o/card?observation_name=${encodeURIComponent(koName)}`;
  function drawProtectedThumbnails(root) {
    if (!root || typeof SJ.drawFishIllustration !== 'function') return;
    root.querySelectorAll('canvas[data-prot-id]').forEach(cv => {
      const p = PROT_BY_ID[cv.dataset.protId];
      if (!p || !p.vis) return;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const g = ctx.createLinearGradient(0, 0, 0, cv.height);
      g.addColorStop(0, '#2a1622'); g.addColorStop(1, '#14263b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.save();
      ctx.translate(cv.width / 2, cv.height / 2);
      SJ.drawFishIllustration(ctx, p.vis, cv.width * 0.82, cv.height * 0.78, 0);
      ctx.restore();
    });
  }

  const CLOSED_SEASONS = [
    { sp: () => L('쏘가리', 'Mandarin fish (Ssogari)', 'コウライケツギョ'), rule: () => L('금어기 전라·경상 4월 20일 ~ 5월 30일 (댐·호수 5/10~6/20), 그 밖의 지역 5월 1일 ~ 6월 10일 (댐·호수 5/20~6/30) · 금지체장 18cm 이하', 'Closed Apr 20 – May 30 in Jeolla & Gyeongsang (dams & lakes May 10 – Jun 20), May 1 – Jun 10 elsewhere (dams & lakes May 20 – Jun 30) · 18 cm or smaller must be released', '禁漁期 全羅・慶尚 4/20〜5/30（ダム・湖5/10〜6/20）、その他 5/1〜6/10（ダム・湖5/20〜6/30）・18cm以下禁止') },
    { sp: () => L('은어', 'Sweetfish (Ayu)', 'アユ'), rule: () => L('금어기 봄(소상기)과 가을(산란기) 두 번 · 강원·경북 4월 20일 ~ 5월 20일, 9월 1일 ~ 10월 31일 · 그 밖의 지역은 날짜가 달라요 (4~5월과 9~11월에는 관할 시·군에 확인)', 'Closed twice a year, in spring and autumn · Gangwon & North Gyeongsang Apr 20 – May 20 and Sep 1 – Oct 31 · Dates differ elsewhere (ask the local office in Apr–May and Sep–Nov)', '禁漁期は春と秋の2回・江原・慶北 4/20〜5/20、9/1〜10/31・その他の地域は日程が異なります（4〜5月と9〜11月は管轄の市・郡に確認）') },
    { sp: () => L('다슬기', 'Marsh snail (Daseulgi)', 'カワニナ'), rule: () => L('금어기 12월 1일 ~ 2월 28일 · 금지체장 각고 1.5cm 이하', 'Closed Dec 1 – Feb 28 · Min shell height 1.5 cm', '禁漁期 12/1〜2/28・殻高1.5cm以下禁止') },
    { sp: () => L('산천어 · 열목어', 'Masu salmon / Lenok', 'ヤマメ・コクチマス'), rule: () => L('열목어 연중 포획 금지(II급) · 산천어 20cm 이하 금지(가을 금어기는 관할 시·군에 확인)', 'Lenok protected year-round · Masu salmon of 20 cm or smaller must be released (ask locally about the autumn closure)', 'コクチマス通年禁止・ヤマメ20cm以下禁止（秋の禁漁期は管轄の市・郡に確認）') }
  ];

  const INVASIVE_LIST = [
    { photoQ: '큰입배스', name: () => L('큰입배스', 'Largemouth Bass', 'オオクチバス'), key: () => L('입이 눈 뒤까지 크게 찢어짐 · 생태계교란 생물 (살아있는 이동·재방류 금지)', 'Jaw extends past eye · Designated invasive (no live transport or re-release)', '口が目の後ろまで裂ける・生態系かく乱生物（生きた運搬・再放流禁止）') },
    { photoQ: '파랑볼우럭', name: () => L('파랑볼우럭 (블루길)', 'Bluegill', 'ブルーギル'), key: () => L('아가미뚜껑 끝이 검푸른 귀 모양 · 재방류·사육·이동 금지', 'Dark blue-black ear flap on gill cover · No release or keeping', 'えらぶた先端が黒青い耳状・再放流・飼育禁止') },
    { photoQ: '붉은귀거북', name: () => L('붉은귀거북 · 리버쿠터', 'Red-eared Slider / Cooter', 'ミシシッピアカミミガメ'), key: () => L('머리 양옆 붉은/노란 띠 · 야생 방생 절대 금지 (과태료/처벌)', 'Red/yellow head stripes · Strictly illegal to release', '頭側面の赤/黄帯・野外放流厳禁') },
    { photoQ: '미국가재', name: () => L('브라운송어 · 미국가재', 'Brown Trout / Red Swamp Crayfish', 'ブラウントラウト・アメリカザリガニ'), key: () => L('생태계교란 생물 지정 · 살아있는 채로 보관·방류 불가', 'Designated invasive · Cannot be kept alive or released', '生態系かく乱生物・生体運搬・放流不可') }
  ];

  const TAMEO_PREP_ITEMS = [
    { id: 'jokdae', name: () => L('족대 (망목 4~6mm)', 'Kick net / Jokdae (4–6mm mesh)', 'タモ網・サデ網（目合4〜6mm）'), q: () => L('탐어 족대 민물고기', 'aquarium stream kick net seine', 'ガサガサ タモ網 三角網'), why: () => L('여울·돌 틈 채집의 필수품', 'Essential for riffle & stone-gap sampling', '瀬や石のすき間の採集に必須') },
    { id: 'net', name: () => L('소형 뜰채 (부드러운 망)', 'Fine soft hand net', '小型手網（柔らかメッシュ）'), q: () => L('탐어 뜰채 민물', 'fine mesh aquarium fish net soft', '水槽 ネット 細かい網 小型'), why: () => L('맨손 대신 개체 이동(독가시·점액 보호)', 'Protects slime coat & prevents catfish spine stings', '粘膜保護・ギギ等のトゲ防止') },
    { id: 'viewbox', name: () => L('아크릴 관찰통 (촬영용)', 'Acrylic photo viewing box', 'アクリル観察ケース'), q: () => L('민물고기 아크릴 관찰통', 'acrylic fish photo viewing box micro fishing', '魚 観察ケース アクリル 撮影'), why: () => L('물고기 측면 촬영 → 사진 동정 정확도 급상승', 'Clean side-profile photos for accurate ID', '横からの撮影で同定精度アップ') },
    { id: 'airpump', name: () => L('휴대용 건전지 기포기 (+여분 건전지)', 'Battery portable air pump + spare batteries', '電池式携帯エアポンプ（予備電池付）'), q: () => L('휴대용 기포기 건전지', 'portable battery aquarium air pump fishing', '乾電池式 エアーポンプ 釣り 携帯'), why: () => L('이동 중 산소 부족 폐사 방지 1순위!', '#1 life-saver during transport', '移動中の酸欠死を防ぐ最重要装備') },
    { id: 'cooler', name: () => L('보냉백 · 아이스팩 (수건 감싸기)', 'Cooler bag + wrapped ice pack', '保冷バッグ＋保冷剤（タオル巻き）'), q: () => L('소형 보냉백 아이스팩', 'small insulated cooler bag ice pack', '小型 保冷バッグ 保冷剤'), why: () => L('여름철(28°C+) 차량 고수온 쇼크 예방', 'Prevents summer heat shock in hot cars', '夏の車内高温ショック防止') },
    { id: 'shoes', name: () => L('아쿠아슈즈 / 미끄럼 방지 웨이더', 'Non-slip river shoes / waders', 'アクアシューズ・滑り止め靴'), q: () => L('계곡 아쿠아슈즈 미끄럼방지', 'non slip river water shoes creek', 'マリンシューズ 川遊び 滑り止め'), why: () => L('이끼 낀 여울 돌·깨진 유리 발 보호', 'Grip on mossy stones & cut protection', 'コケ石の転倒・ケガ防止') },
    { id: 'bucket', name: () => L('채집통 · 튼튼한 지퍼백', 'Collection bucket / heavy zip bags', '採集バケツ・厚手チャック袋'), q: () => L('접이식 두레박 채집통', 'collapsible fishing bucket live bait', '折りたたみ バケツ 釣り 観察'), why: () => L('육식어(꺽지·동사리)와 소형어 분리 보관', 'Separate predators from small fish', '肉食魚と小型魚の分離保管') },
    { id: 'thermo', name: () => L('휴대용 수온계', 'Pocket thermometer', '携帯水温計'), q: () => L('어항 디지털 수온계', 'waterproof digital pocket water thermometer', 'デジタル 水温計 携帯 釣り'), why: () => L('채집지 수온 확인 → 귀가 후 물맞댐 기준', 'Check stream temp to match acclimation at home', '採集地の水温確認・水合わせ基準') }
  ];

  // ---- Persistent Tameo Log & 64-Species Dex (localStorage + JSON backup) ----
  const TAMEO_KEY = 'aq_tameo_v1';
  const TAMEO_PREP_KEY = 'aq_tameo_prep_v1';
  const ALL_FIND_IDS = FIND_GROUPS.flatMap(g => g.ids);
  const ALL_FIND_SET = new Set(ALL_FIND_IDS);
  const ENDEMIC_IDS = ALL_FIND_IDS.filter(id => FIND_KEY[id]?.[3] === 1);

  const esc = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  const MAX_TRIPS = 300, KEEP_TRIPS = 320;   // new trips stop at the first; the second leaves room for undoing a deletion, so nothing stored is ever cut off
  function tameoLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(TAMEO_KEY) || 'null');
      if (o && typeof o === 'object' && Array.isArray(o.trips)) {
        // an entry that is not a trip (damaged storage) would stop the whole journal from drawing: leave it out, and read a trip's catch as a list of {id}
        const trips = o.trips.filter(tr => tr && typeof tr === 'object' && !Array.isArray(tr)).map(tr => (Array.isArray(tr.fish) && tr.fish.every(x => x && typeof x === 'object')) ? tr : { ...tr, fish: Array.isArray(tr.fish) ? tr.fish.filter(x => x && typeof x === 'object') : [] });
        return { trips: trips.slice(0, KEEP_TRIPS), dex: Array.isArray(o.dex) ? o.dex.filter(id => ALL_FIND_SET.has(id)) : [] };
      }
    } catch (_) {}
    return { trips: [], dex: [] };
  }
  function tameoSave(d) {
    try {
      localStorage.setItem(TAMEO_KEY, JSON.stringify({ trips: (d.trips || []).slice(0, KEEP_TRIPS), dex: [...new Set((d.dex || []).filter(id => ALL_FIND_SET.has(id)))] }));
      return true;
    } catch (_) {
      showToast(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 저장하지 못했어요. [사진만 정리]로 용량을 확보하거나 JSON 백업을 저장해 주세요', '⚠️ Browser storage is full — could not save. Clear field photos or export a JSON backup.', '⚠️ 保存容量がいっぱいで保存できませんでした。写真整理かJSONバックアップをご利用ください'), state.lang), 'warn');
      return false;
    }
  }
  function tameoDataOk(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
    const BAD = new Set(['__proto__', 'constructor', 'prototype']);
    if (!Object.keys(o).every(k => (k === 'trips' || k === 'dex') && !BAD.has(k))) return false;
    if (!Array.isArray(o.trips) || o.trips.length > KEEP_TRIPS) return false;
    if (o.dex !== undefined && (!Array.isArray(o.dex) || o.dex.length > 100 || !o.dex.every(x => typeof x === 'string' && ALL_FIND_SET.has(x)))) return false;
    for (const tr of o.trips) {
      if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return false;
      if (typeof tr.id !== 'string' || tr.id.length > 40 || /[<>]/.test(tr.id)) return false;
      if (typeof tr.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tr.date)) return false;
      if (typeof tr.sys !== 'string' || !/^[hgnse]?$/.test(tr.sys)) return false;
      if (tr.place !== undefined && (typeof tr.place !== 'string' || tr.place.length > 60 || /[<>]/.test(tr.place))) return false;
      if (tr.memo !== undefined && (typeof tr.memo !== 'string' || tr.memo.length > 120 || /[<>]/.test(tr.memo))) return false;
      if (tr.photo !== undefined && tr.photo !== '' && (typeof tr.photo !== 'string' || tr.photo.length > 95000 || !/^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(tr.photo))) return false;
      if (tr.temp !== undefined && tr.temp !== null && (typeof tr.temp !== 'number' || !Number.isFinite(tr.temp))) return false;
      if (!Array.isArray(tr.fish) || tr.fish.length > 130) return false;
      for (const f of tr.fish) {
        if (!f || typeof f !== 'object' || !ALL_FIND_SET.has(f.id)) return false;
        if (typeof f.n !== 'number' || !Number.isFinite(f.n) || f.n < 1 || f.n > 200) return false;
        if (f.keep !== undefined && typeof f.keep !== 'boolean') return false;
      }
    }
    return true;
  }
  function tameoObservedSet(data = tameoLoad()) {
    const s = new Set(data.dex || []);
    (data.trips || []).forEach(tr => (tr.fish || []).forEach(f => { if (ALL_FIND_SET.has(f.id)) s.add(f.id); }));
    return s;
  }
  function prepLoad() {
    try { const a = JSON.parse(localStorage.getItem(TAMEO_PREP_KEY) || '[]'); return new Set(Array.isArray(a) ? a : []); } catch (_) { return new Set(); }
  }
  function prepSave(set) {
    try { localStorage.setItem(TAMEO_PREP_KEY, JSON.stringify([...set])); return true; } catch (_) { showToast(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 저장하지 못했어요', '⚠️ Browser storage is full — could not save', '⚠️ 保存容量がいっぱいで保存できませんでした')), 'warn'); return false; }
  }

  function buildTameoCafeText(tr) {
    const sysLbl = RIVER_INFO[tr.sys] ? RIVER_INFO[tr.sys].name() : L('국내 하천', 'Korean stream', '韓国の川');
    const shortNm = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {}).split(' (')[0].split('（')[0];
    const uniqIds = [...new Set((tr.fish || []).map(f => f.id))];
    const lines = [
      `[${tr.date}] ${sysLbl}${tr.place ? ` · ${tr.place}` : ''} ${L('탐어 기록', 'Field Trip Log', '採集記録')}`,
      tr.temp != null ? `🌡️ ${L('현장 수온', 'Stream temp', '現地水温')}: ${SJ.fmtTemp ? SJ.fmtTemp(tr.temp) : `${tr.temp}°C`}` : '',
      tr.memo ? `📝 ${tr.memo}` : '',
      `🐟 ${L(`확인 어종 총 ${uniqIds.length}종`, `Total ${uniqIds.length} species observed`, `確認魚種 ${uniqIds.length}種`)}:`
    ].filter(Boolean);
    (tr.fish || []).forEach((f, i) => {
      const end = FIND_KEY[f.id]?.[3] ? ` [${L('한국 고유종', 'Endemic', '固有種')}]` : '';
      const act = f.keep ? L('사육 입수', 'Kept', '飼育') : L('관찰 후 방생', 'Released', '放流');
      lines.push(`${i + 1}. ${shortNm(f.id)} ×${f.n}${end} — ${act}`);
    });
    lines.push('');
    lines.push(L('※ 보호종 서식지 보호를 위해 상세 지번은 생략했습니다. · 기록: 수조다 (sujoda.kr)', '※ Exact spot hidden to protect native habitats. · Logged with Sujoda (sujoda.kr)', '※ 保護種保護のため詳細地番は省略しています。・記録: Sujoda (sujoda.kr)'));
    return lines.join('\n');
  }

  function isImageLikeFile(file) {
    if (!file) return false;
    if (/^image\//i.test(file.type || '')) return true;
    return /\.(?:jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name || '');
  }
  function compressImageEl(img) {
    try {
      if (!img || !img.naturalWidth || !img.naturalHeight) return '';
      const maxW = 480, maxH = 360;
      const sc = Math.min(1, maxW / Math.max(1, img.naturalWidth), maxH / Math.max(1, img.naturalHeight));
      const w = Math.max(16, Math.round(img.naturalWidth * sc)), h = Math.max(16, Math.round(img.naturalHeight * sc));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      let dataUrl = cv.toDataURL('image/jpeg', 0.72);
      if (dataUrl.length > 75000) dataUrl = cv.toDataURL('image/jpeg', 0.55);
      return dataUrl.length <= 95000 ? dataUrl : '';
    } catch (_) { return ''; }
  }
  function compressTameoPhoto(file, cb) {
    if (!isImageLikeFile(file)) { cb(''); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try { cb(compressImageEl(img)); }
      finally { try { URL.revokeObjectURL(url); } catch (_) {} }
    };
    img.onerror = () => { try { URL.revokeObjectURL(url); } catch (_) {} cb(''); };
    img.src = url;
  }

  function buildTameoCardPng(tr, photoImg) {
    const allFish = tr.fish || [];
    const fish = allFish.slice(0, 12);
    const extraCnt = Math.max(0, allFish.length - fish.length);
    const memoTxt = String(tr.memo || '').trim();
    const hasPhoto = !!(photoImg && (photoImg.naturalWidth || photoImg.width) > 0);
    const cols = 3, rows = Math.max(1, Math.ceil(fish.length / cols));
    const W = 1080, P = 48, cardH = 188, gap = 18;
    const memoH = memoTxt ? 44 : 0;
    const photoH = hasPhoto ? 340 : 0;
    const extraH = extraCnt ? 38 : 0;
    const H = P + 128 + memoH + (hasPhoto ? photoH + 20 : 0) + rows * (cardH + gap) + extraH + 74 + P;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const F = (px, w = 700) => `${w} ${px}px system-ui, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`;
    const bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#071626'); bg.addColorStop(1, '#0c273b');
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.textBaseline = 'top';
    const sysLbl = RIVER_INFO[tr.sys] ? RIVER_INFO[tr.sys].name() : L('국내 하천', 'Korean stream', '韓国の川');
    x.fillStyle = '#5eead4'; x.font = F(26, 800);
    x.fillText(`🎣 ${L('탐어 출조 리포트', 'FIELD COLLECTING LOG', 'ガサガサ採集レポート')}`, P, P);
    const maxLineW = W - P * 2;
    x.fillStyle = '#f8fafc'; x.font = F(44, 800);
    const cut = (s) => { if (x.measureText(s).width <= maxLineW) return s; let q = [...s]; while (q.length > 1 && x.measureText(q.join('') + '…').width > maxLineW) q.pop(); return q.join('').trimEnd() + '…'; };
    x.fillText(cut(`${sysLbl}${tr.place ? ` · ${tr.place}` : ''}`), P, P + 38, maxLineW);
    const uniqIds = [...new Set(allFish.map(f => f.id))];
    const endCnt = uniqIds.filter(id => FIND_KEY[id]?.[3]).length;
    const tempDisp = tr.temp != null ? (typeof SJ.fmtTemp === 'function' ? SJ.fmtTemp(tr.temp) : `${tr.temp}°C`) : '';
    x.fillStyle = '#94a3b8'; x.font = F(24, 600);
    x.fillText(`${tr.date}${tempDisp ? `  ·  🌡️ ${tempDisp}` : ''}  ·  ${L(`총 ${uniqIds.length}종 (고유종 ${endCnt}종)`, `${uniqIds.length} species (${endCnt} endemic)`, `計${uniqIds.length}種（固有${endCnt}種）`)}`, P, P + 94, maxLineW);
    if (memoTxt) {
      x.fillStyle = '#cbd5e1'; x.font = F(21, 500);
      const maxChars = 54;
      x.fillText(`📝 ${memoTxt.length > maxChars ? memoTxt.slice(0, maxChars - 1) + '…' : memoTxt}`, P, P + 132, maxLineW);
    }
    let y0 = P + 140 + memoH;
    if (hasPhoto) {
      const pw = W - P * 2, ph = photoH;
      const iw = photoImg.naturalWidth || photoImg.width, ih = photoImg.naturalHeight || photoImg.height;
      const sc = Math.max(pw / iw, ph / ih);
      const dw = iw * sc, dh = ih * sc;
      x.save();
      x.beginPath(); if (x.roundRect) x.roundRect(P, y0, pw, ph, 18); else x.rect(P, y0, pw, ph); x.clip();
      x.drawImage(photoImg, P + (pw - dw) / 2, y0 + (ph - dh) / 2, dw, dh);
      x.restore();
      x.strokeStyle = 'rgba(148, 163, 184, 0.35)'; x.lineWidth = 1.5;
      x.beginPath(); if (x.roundRect) x.roundRect(P, y0, pw, ph, 18); else x.rect(P, y0, pw, ph); x.stroke();
      y0 += ph + 20;
    }
    const cellW = Math.floor((W - P * 2 - gap * (cols - 1)) / cols);
    fish.forEach((f, idx) => {
      const sp = SPECIES.find(s => s.id === f.id);
      const col = idx % cols, row = Math.floor(idx / cols);
      const cx = P + col * (cellW + gap), cy = y0 + row * (cardH + gap);
      x.fillStyle = 'rgba(15, 23, 42, 0.72)';
      x.beginPath(); if (x.roundRect) x.roundRect(cx, cy, cellW, cardH, 16); else x.rect(cx, cy, cellW, cardH); x.fill();
      x.strokeStyle = FIND_KEY[f.id]?.[3] ? 'rgba(45, 212, 191, 0.45)' : 'rgba(148, 163, 184, 0.22)';
      x.lineWidth = 1.5; x.stroke();
      if (sp && typeof SJ.drawFishIllustration === 'function') {
        x.save(); x.translate(cx + cellW / 2, cy + 68);
        SJ.drawFishIllustration(x, sp, cellW * 0.74, 104, 0);
        x.restore();
      }
      const nm = loc((sp || {}).name || {}).split(' (')[0].split('（')[0];
      x.fillStyle = '#f1f5f9'; x.font = F(23, 800); x.fillText(`${nm} ×${f.n}`, cx + 16, cy + 124, cellW - 32);
      x.fillStyle = f.keep ? '#fde68a' : '#86efac'; x.font = F(19, 700);
      x.fillText(`${f.keep ? L('사육 입수', 'Kept', '飼育') : L('관찰 후 방생', 'Released', '放流')}${FIND_KEY[f.id]?.[3] ? ` · ${L('고유종', 'Endemic', '固有種')}` : ''}`, cx + 16, cy + 154, cellW - 32);
    });
    if (extraCnt) {
      x.fillStyle = '#93c5fd'; x.font = F(22, 700);
      x.fillText(L(`＋ 외 ${extraCnt}종 더 기록됨 (전체 목록은 카페 후기 복사 참고)`, `＋ ${extraCnt} more species recorded`, `＋ ほか${extraCnt}種を記録`), P, y0 + rows * (cardH + gap) + 4);
    }
    const fy = H - P - 42;
    x.fillStyle = '#64748b'; x.font = F(22, 600);
    x.fillText(L('수조다 · 한국 민물고기 탐어 도감 & 어항 시뮬레이터', 'Sujoda · Korean Native Fish Field Guide & Simulator', 'Sujoda · 韓国淡水魚採集図鑑＆水槽シミュレーター'), P, fy);
    x.fillStyle = '#38bdf8'; x.textAlign = 'right'; x.font = F(26, 800);
    x.fillText('sujoda.kr', W - P, fy - 2); x.textAlign = 'left';
    return c;
  }

  function applyTameoToTank(tr) {
    const keepList = (tr.fish || []).filter(f => f.keep);
    const targets = keepList.length ? keepList : (tr.fish || []);
    if (!targets.length) { showToast(L('먼저 탐어 기록에 어종을 추가해 주세요', 'Add at least one species to the trip first', 'まず記録に魚種を追加してください'), 'warn'); return; }
    const hasRiffle = targets.some(f => (FIND_TRAIT[f.id]?.[2] || '').includes('r'));
    const maxAdult = targets.reduce((m, f) => Math.max(m, Number(SPECIES.find(s => s.id === f.id)?.sizeCm) || 0), 0);
    const basePreset = (hasRiffle || maxAdult >= 15) ? 'n_stream' : 'n_pond';
    const run = () => {
      SJ.applySetupPreset(basePreset, true, { skipPostCheckpoint: true });
      if (basePreset === 'n_pond' && maxAdult >= 8) {
        state.tankPresetId = 'tank60';
        state.selectedFilterIds = ['qq_bc600'];
      } else if (maxAdult >= 22) {
        state.tankPresetId = 'tank120';
        state.selectedFilterIds = ['eheim_2217'];
      }
      state.tankGroup = (SJ.TANK_PRESETS || []).find(x => x.id === state.tankPresetId)?.group || state.tankGroup;
      state.stockCounts = {}; state.setupId = '';
      targets.forEach(f => { state.stockCounts[f.id] = (state.stockCounts[f.id] || 0) + Math.min(30, Math.max(1, f.n || 1)); });
      SJ.notifyFishChange?.();
      SJ.syncWiringAuto?.();
      SJ.recalcAndRenderAll?.(true);
      SJ.historyCheckpoint?.();
      document.getElementById('findModal')?.classList.remove('open');
      showToast(L(`🐟 탐어 어종 ${targets.length}종으로 토종어항을 세팅했어요! 진단 리포트에서 수조 크기·수류·합사 경고를 확인해 보세요`, `🐟 Loaded ${targets.length} collected species into a Korean native tank! Check the report for tank size, flow & compatibility.`, `🐟 採集した${targets.length}種で日淡・韓国在来水槽をセットしました！診断レポートでサイズや相性を確認してください`), 'ok');
    };
    if (SJ.isTankEmpty && SJ.isTankEmpty()) run();
    else if (typeof SJ.confirmReplace === 'function') SJ.confirmReplace('tank', run);
    else run();
  }

  const TAMEO_DRAFT_KEY = 'aq_tameo_draft_v1';
  const curTempUnit = () => (state.lang === 'en' ? 'F' : 'C');
  const blankDraft = (sys = 'h') => ({ date: todayIso(), sys, place: '', temp: '', tempUnit: curTempUnit(), memo: '', photo: '', fish: [] });
  function syncDraftTempUnit() {
    const dr = findState.draft;
    if (!dr) return;
    const want = curTempUnit();
    const had = dr.tempUnit === 'F' || dr.tempUnit === 'C' ? dr.tempUnit : want;
    if (had !== want && dr.temp !== '' && dr.temp != null) {
      const n = Number(dr.temp);
      if (Number.isFinite(n)) {
        dr.temp = String(want === 'F' ? Math.round((n * 9 / 5 + 32) * 10) / 10 : Math.round(((n - 32) * 5 / 9) * 10) / 10);
      }
    }
    dr.tempUnit = want;
  }
  // the day changed while the page stayed open: an unwritten trip is dated today, not the day the page was opened
  function findNewDay(was, now) {
    for (const d of [findState.draft, findState.stash]) if (d && d.date === was && !draftHasText(d) && (d === findState.stash || (findState.editIdx < 0 && !findState.editId))) d.date = now;
    const inp = document.getElementById('tmDate'); if (inp) { inp.max = now; inp.value = findState.draft.date; }
  }
  // the outline shown in a frame drawn from snout to tail (head on the left; turned over when the head is on the right)
  const FIND_SIL = '<svg class="find-sil" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M2 20 C8 9 24 3 44 3 C60 3 72 9 82 16 L98 4 L94 20 L98 36 L82 24 C72 31 60 37 44 37 C24 37 8 31 2 20 Z"/><circle cx="12" cy="17" r="2"/></svg>';
  // the fish as the analysis cut it out, drawn over the photo: everything else dimmed, a line around the fish
  const findOlSvg = (ol) => { let p = ''; for (let k = 0; k < ol.length; k += 2) p += (k ? 'L' : 'M') + ol[k] + ' ' + ol[k + 1]; return `<svg id="findOl" class="find-ol" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path class="dim" fill-rule="evenodd" d="M0 0H1V1H0Z ${p}Z"/><path class="edge" d="${p}Z"/></svg>`; };
  const findBoxGeo = (b, r) => ({ cx: (b.x0 + b.x1) / 2 * r.width, cy: (b.y0 + b.y1) / 2 * r.height, hw: (b.x1 - b.x0) / 2 * r.width, hh: (b.y1 - b.y0) / 2 * r.height, a: b.a || 0 });
  const rotShouldBeIn = (b, r) => {
    if (!r || !r.width || !r.height) return b.x1 > 0.88;
    const G = findBoxGeo(b, r);
    const hx = G.cx + (G.hw + 21) * Math.cos(G.a), hy = G.cy + (G.hw + 21) * Math.sin(G.a);
    return hx < 14 || hx > r.width - 14 || hy < 14 || hy > r.height - 14;
  };
  const draftHasText = (d) => !!(d && (d.place || d.temp || d.memo || d.photo || (d.fish && d.fish.length)));
  // done with an old trip (saved, cancelled or deleted): the new one that was being written comes back
  function endEdit(sys) {
    const back = findState.stash; findState.editIdx = -1; findState.editId = null; findState.stash = null; findState.draft = back || blankDraft(sys);
    return !!back;
  }
  function saveDraft() {
    try {
      const d = findState.draft || blankDraft();
      const hasContent = draftHasText(d) || !!findState.stash;
      if (!hasContent && !findState.editId && findState.editIdx < 0) { localStorage.removeItem(TAMEO_DRAFT_KEY); return; }
      const payload = { editIdx: findState.editIdx, editId: findState.editId || null, draft: d, ...(findState.stash ? { stash: findState.stash } : {}) };
      try { localStorage.setItem(TAMEO_DRAFT_KEY, JSON.stringify(payload)); }
      catch (_) { localStorage.setItem(TAMEO_DRAFT_KEY, JSON.stringify({ ...payload, draft: { ...d, photo: '' }, ...(findState.stash ? { stash: { ...findState.stash, photo: '' } } : {}) })); }
    } catch (_) {}
  }
  function loadDraft() {
    try {
      const o = JSON.parse(localStorage.getItem(TAMEO_DRAFT_KEY) || 'null');
      if (o && o.draft && typeof o.draft === 'object') {
        const clean = (d) => ({
          date: /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date : todayIso(),
          sys: RIVER_INFO[d.sys] ? d.sys : 'h',
          place: String(d.place || '').slice(0, 40),
          temp: String(d.temp ?? '').slice(0, 8),
          tempUnit: d.tempUnit === 'F' || d.tempUnit === 'C' ? d.tempUnit : curTempUnit(),
          memo: String(d.memo || '').slice(0, 120),
          photo: typeof d.photo === 'string' && d.photo.startsWith('data:image/') ? d.photo : '',
          fish: Array.isArray(d.fish) ? d.fish.filter(f => f && ALL_FIND_SET.has(f.id)).map(f => ({ id: f.id, n: Math.max(1, Math.min(99, Number(f.n) || 1)), keep: !!f.keep })) : []
        });
        findState.stash = o.stash && typeof o.stash === 'object' ? clean(o.stash) : null;
        findState.editIdx = Number.isInteger(o.editIdx) ? o.editIdx : -1;
        findState.editId = typeof o.editId === 'string' && o.editId ? o.editId : null;
        findState.draft = clean(o.draft);
        syncDraftTempUnit();
      }
    } catch (_) {}
  }
  const findState = { tab: 'id', group: null, url: null, q: {}, an: null, box: null, pair: null, idQ: '', guideQ: '', logQ: '', logSys: '', editIdx: -1, editId: null, stash: null, draft: blankDraft(), dexOpen: false };
  loadDraft();
  function renderFind() {
    const body = document.getElementById('findBody'); if (!body) return;
    const prevUnit = findState.draft?.tempUnit;
    syncDraftTempUnit();
    if (prevUnit && prevUnit !== findState.draft?.tempUnit) saveDraft();
    const tData = tameoLoad();
    if (findState.editId) {
      findState.editIdx = (tData.trips || []).findIndex(t => t && t.id === findState.editId);
      if (findState.editIdx < 0) findState.editId = null;
    }
    const obsSet = tameoObservedSet(tData);
    document.getElementById('findTitle').textContent = L('🎣 한국 민물고기 탐어 · 동정 · 도감', '🎣 Native Fish Finder · Field Log · Guide', '🎣 韓国淡水魚 採集・同定・図鑑');
    const draftCnt = (findState.draft.fish || []).length;
    const tabsBar = `<div class="find-tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${findState.tab === 'id'}" class="find-tab ${findState.tab === 'id' ? 'on' : ''}" data-find-tab="id">🔍 ${L('종 동정·수계', 'Identify', '種同定・水系')}</button>
      <button type="button" role="tab" aria-selected="${findState.tab === 'log'}" class="find-tab ${findState.tab === 'log' ? 'on' : ''}" data-find-tab="log">📓 ${L(`탐어 일지 (${obsSet.size}/64)`, `Field Log (${obsSet.size}/64)`, `採集日誌 (${obsSet.size}/64)`)}${draftCnt ? ` <span class="tm-draft-pill">+${draftCnt}</span>` : ''}</button>
      <button type="button" role="tab" aria-selected="${findState.tab === 'guide'}" class="find-tab ${findState.tab === 'guide' ? 'on' : ''}" data-find-tab="guide">🚨 ${L('보호종·금어기', 'Protected', '保護種・禁漁期')}</button>
      <button type="button" role="tab" aria-selected="${findState.tab === 'prep'}" class="find-tab ${findState.tab === 'prep' ? 'on' : ''}" data-find-tab="prep">🎒 ${L('준비물·운반', 'Prep', '持ち物・運搬')}</button>
    </div>`;

    if (findState.tab === 'log') {
      const endObs = ENDEMIC_IDS.filter(id => obsSet.has(id)).length;
      const pct = Math.round((obsSet.size / ALL_FIND_IDS.length) * 100);
      const shortNm = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {}).split(' (')[0].split('（')[0];
      const dr = findState.draft;
      const sysOpts = Object.entries(RIVER_INFO).map(([k, v]) => `<option value="${k}" ${dr.sys === k ? 'selected' : ''}>${v.name()}</option>`).join('');
      const sortNm = (a, b) => shortNm(a).localeCompare(shortNm(b), state.lang === 'ja' ? 'ja' : (state.lang === 'en' ? 'en' : 'ko'));
      const inSys = ALL_FIND_IDS.filter(id => !(FIND_TRAIT[id]?.[3]) || FIND_TRAIT[id][3].includes(dr.sys)).sort(sortNm);
      const otherSys = ALL_FIND_IDS.filter(id => FIND_TRAIT[id]?.[3] && !FIND_TRAIT[id][3].includes(dr.sys)).sort(sortNm);
      const optOf = (id) => `<option value="${id}">${esc(shortNm(id))}${FIND_KEY[id]?.[3] ? ' ★' : ''}</option>`;
      const spOpts = otherSys.length
        ? `<optgroup label="${esc(RIVER_INFO[dr.sys]?.name?.() || '')} ${L('출현 어종', 'species', '出現魚種')} (${inSys.length})">${inSys.map(optOf).join('')}</optgroup><optgroup label="${L('기타 국내 토종어', 'Other native species', 'その他の在来魚')} (${otherSys.length})">${otherSys.map(optOf).join('')}</optgroup>`
        : inSys.map(optOf).join('');
      body.innerHTML = `${tabsBar}
        <div class="tm-dex-card">
          <div class="tm-dex-head"><b>🏆 ${L('내 한국 토종어 채집 도감', 'My Korean Native Fish Dex', 'わたしの在来魚採集図鑑')}</b><span><b>${obsSet.size}</b> / ${ALL_FIND_IDS.length} (${pct}%) · ${L(`고유종 ${endObs}/${ENDEMIC_IDS.length}`, `${endObs}/${ENDEMIC_IDS.length} endemic`, `固有種 ${endObs}/${ENDEMIC_IDS.length}`)}</span></div>
          <div class="tm-dex-bar"><i style="width:${pct}%"></i></div>
          <details class="tm-dex-fold" ${findState.dexOpen ? 'open' : ''}>
            <summary>${L('64종 도감 스탬프 펼쳐보기 (클릭해 직접 체크 가능)', 'View all 64 species stamps (click to toggle)', '64種スタンプ一覧（タップでチェック可）')}</summary>
            <div class="tm-dex-grid">${ALL_FIND_IDS.map(id => `<button type="button" class="tm-dex-chip ${obsSet.has(id) ? 'on' : ''}" data-tameo-dex="${id}">${obsSet.has(id) ? '✓ ' : ''}${esc(shortNm(id))}${FIND_KEY[id]?.[3] ? '<i>★</i>' : ''}</button>`).join('')}</div>
          </details>
        </div>
        <div class="tm-composer">
          <b>${findState.editIdx >= 0 ? `✏️ ${L('탐어 출조 기록 수정 중', 'Editing Field Trip', '採集記録を編集中')}` : `✍️ ${L('오늘 탐어 출조 기록하기', 'Log a Field Trip', '今日の採集を記録')}`}</b>
          <div class="tm-form-grid">
            <input id="tmDate" type="date" value="${esc(dr.date)}" max="${todayIso()}" aria-label="${L('날짜', 'Date', '日付')}">
            <select id="tmSys" aria-label="${L('수계', 'River system', '水系')}">${sysOpts}</select>
            <input id="tmPlace" type="text" maxlength="40" value="${esc(dr.place)}" placeholder="${L('하천·지역 (예: 가평 ○○천)', 'Stream / region (e.g. Gapyeong)', '河川・地域名')}" aria-label="${L('하천명', 'Location', '場所')}">
            <input id="tmTemp" type="number" inputmode="decimal" step="any" min="${state.lang === 'en' ? 32 : 0}" max="${state.lang === 'en' ? 104 : 40}" value="${esc(dr.temp)}" placeholder="${state.lang === 'en' ? 'Temp °F' : L('수온 °C', 'Temp °F', '水温 °C')}" aria-label="${L('수온', 'Temp', '水温')}">
          </div>
          <input id="tmMemo" class="tm-memo-input" type="text" maxlength="120" value="${esc(dr.memo || '')}" placeholder="${L('📝 현장 메모 (선택 · 예: 맑은 물, 자갈 여울 수심 40cm, 족대 채집)', '📝 Field memo (optional · water clarity, depth, riffle notes...)', '📝 現地メモ（任意・水深・底質・採集法など）')}" aria-label="${L('현장 메모', 'Field memo', '現地メモ')}">
          <div class="tm-photo-row">
            <label class="btn btn-sm" style="cursor:pointer;">📷 ${dr.photo ? L('현장 사진 변경', 'Change photo', '写真を変更') : L('현장 사진 첨부 (선택)', 'Attach field photo', '現地写真を添付')}<input id="tmPhoto" type="file" accept="image/*" hidden></label>
            ${dr.photo ? `<img class="tm-photo-prev" src="${dr.photo}" alt="${L('첨부한 현장 사진', 'Attached field photo', '添付写真')}"><button type="button" class="btn btn-sm" data-tameo-photo-clear="1">✕ ${L('사진 제거', 'Remove', '削除')}</button>` : `<span class="find-note" style="margin:0;">${L('기기에만 자동 축소 저장 · PNG 카드에 함께 출력', 'Saved locally (auto-resized) & shown on PNG card', '端末内に縮小保存・PNGカードにも出力')}</span>`}
          </div>
          <div class="tm-add-row">
            <select id="tmSpPick" aria-label="${L('어종 선택', 'Species', '魚種')}">${spOpts}</select>
            <input id="tmSpN" type="number" inputmode="numeric" min="1" max="99" value="1" aria-label="${L('마릿수', 'Count', '匹数')}">
            <select id="tmSpKeep" aria-label="${L('방생/사육', 'Release/Keep', '放流/飼育')}"><option value="0">${L('관찰 후 방생', 'Release', '放流')}</option><option value="1">${L('사육 입수', 'Keep', '飼育')}</option></select>
            <button type="button" class="btn btn-sm" data-tameo-draft-add="1">＋ ${L('추가', 'Add', '追加')}</button>
          </div>
          ${dr.fish.length ? `<div class="tm-draft-list">${dr.fish.map((f, idx) => `<span class="tm-fish-pill ${f.keep ? 'keep' : ''}"><span>${esc(shortNm(f.id))} ×${f.n} · ${f.keep ? L('사육', 'Keep', '飼育') : L('방생', 'Rel', '放流')}</span><button type="button" data-tameo-draft-dec="${idx}" title="${L('1마리 빼기', '-1', '-1')}" aria-label="-1">−</button><button type="button" data-tameo-draft-inc="${idx}" title="${L('1마리 더하기', '+1', '+1')}" aria-label="+1">+</button><button type="button" data-tameo-draft-toggle="${idx}" title="${L('방생/사육 전환', 'Toggle keep/release', '切替')}">⇄</button><button type="button" data-tameo-draft-del="${idx}" aria-label="remove">✕</button></span>`).join('')}</div>` : `<div class="find-note" style="margin:4px 0 0;">${L('위에서 어종을 추가하거나, [종 동정] 탭에서 "+ 탐어 기록"을 눌러 담을 수 있어요.', 'Add species above, or tap "+ Log catch" on any species in the Identify tab.', '上から追加するか、「種同定」タブの「+採集記録」から追加できます。')}</div>`}
          <div class="tm-save-row">
            <span class="find-note" style="margin:0;">🔒 ${L('보호종 서식지 보호를 위해 상세 지번은 적지 마세요.', 'Avoid exact GPS/addresses to protect habitats.', '保護種保護のため詳細地番は控えてください。')}</span>
            <span style="display:inline-flex;gap:6px;">
              ${findState.editIdx >= 0 ? `<button type="button" class="btn btn-sm" data-tameo-edit-cancel="1">${L('취소', 'Cancel', 'キャンセル')}</button>` : ''}
              <button type="button" class="btn btn-sm btn-teal" data-tameo-save="1" ${dr.fish.length ? '' : 'disabled'}>💾 ${findState.editIdx >= 0 ? L('수정 완료', 'Update Trip', '更新する') : L('출조 기록 저장', 'Save Trip', '記録を保存')}</button>
            </span>
          </div>
        </div>
        <div class="tm-trips">
          ${(() => {
            const pCnt = tData.trips.filter(tr => tr && tr.photo).length;
            if (!pCnt) return '';
            const pKb = Math.round(tData.trips.reduce((a, tr) => a + (tr?.photo ? tr.photo.length * 2 : 0), 0) / 1024);
            return `<div class="tm-storage-bar"><span>📷 ${L(`저장된 현장 사진 ${pCnt}장 (${pKb} KB)`, `${pCnt} saved field photo(s) (${pKb} KB)`, `保存済みの現地写真 ${pCnt}枚 (${pKb} KB)`)}</span><button type="button" class="btn btn-sm" data-tameo-prune-photos="1">🧹 ${L('기록 유지 · 사진만 정리', 'Keep logs · clear photos', '記録を残し写真のみ削除')}</button></div>`;
          })()}
          ${tData.trips.length ? (() => {
            const renderTripList = () => {
              const lq = (findState.logQ || '').trim();
              const ls = findState.logSys || '';
              const matched = tData.trips.map((tr, ti) => ({ tr, ti })).filter(({ tr }) => {
                if (ls && tr.sys !== ls) return false;
                if (!lq) return true;
                const sysNm = RIVER_INFO[tr.sys] ? RIVER_INFO[tr.sys].name() : '';
                const fNames = (tr.fish || []).map(f => shortNm(f.id)).join(' ');
                const hay = `${tr.date || ''} ${sysNm} ${tr.place || ''} ${tr.memo || ''} ${fNames}`;
                return SJ.matchSearch ? SJ.matchSearch(hay, lq) : hay.toLowerCase().includes(lq.toLowerCase());
              });
              if (!matched.length) return `<div class="find-note">${L('조건에 맞는 출조 기록이 없습니다.', 'No field trips match your filter.', '条件に一致する記録がありません。')}</div>`;
              return matched.map(({ tr, ti }) => {
                const sysName = RIVER_INFO[tr.sys] ? RIVER_INFO[tr.sys].name() : L('국내 하천', 'Stream', '河川');
                const keepCnt = (tr.fish || []).filter(f => f.keep).length;
                return `<div class="tm-trip-card">
                  <div class="tm-trip-head"><b>📅 ${esc(tr.date)} · ${esc(sysName)}${tr.place ? ` (${esc(tr.place)})` : ''}${tr.temp != null ? ` · ${typeof SJ.fmtTemp === 'function' ? SJ.fmtTemp(tr.temp) : `${tr.temp}°C`}` : ''}</b><span class="tm-trip-head-acts"><button type="button" class="tm-del" data-tameo-trip-edit="${ti}" title="${L('수정', 'Edit', '編集')}" aria-label="${L('수정', 'Edit', '編集')}">✏️</button><button type="button" class="tm-del" data-tameo-trip-del="${ti}" title="${L('삭제', 'Delete', '削除')}" aria-label="${L('삭제', 'Delete', '削除')}">✕</button></span></div>
                  ${tr.photo ? `<img class="tm-trip-photo" src="${tr.photo}" alt="${esc(tr.place || sysName)}">` : ''}
                  ${tr.memo ? `<div class="tm-trip-memo">📝 ${esc(tr.memo)}</div>` : ''}
                  <div class="tm-trip-fish">${(tr.fish || []).map(f => `<span class="tm-fish-pill ${f.keep ? 'keep' : ''}">${esc(shortNm(f.id))} ×${f.n}${FIND_KEY[f.id]?.[3] ? ' ★' : ''} <small>${f.keep ? L('사육', 'Keep', '飼育') : L('방생', 'Rel', '放流')}</small></span>`).join('')}</div>
                  <div class="tm-trip-acts">
                    <button type="button" class="btn btn-sm" data-tameo-png="${ti}">🖼️ ${L('탐어 카드 PNG', 'Card PNG', 'カード画像')}</button>
                    <button type="button" class="btn btn-sm" data-tameo-copy="${ti}">📋 ${L('카페 후기 복사', 'Copy Post', '投稿コピー')}</button>
                    <button type="button" class="btn btn-sm btn-teal" data-tameo-tank="${ti}">🐟 ${keepCnt ? L(`데려온 ${keepCnt}종 어항 세팅`, `Setup tank (${keepCnt})`, `持ち帰り${keepCnt}種で水槽作成`) : L('이 어종들로 어항 세팅', 'Setup Native Tank', 'この魚で水槽セット')}</button>
                  </div>
                </div>`;
              }).join('');
            };
            findState._renderTripList = renderTripList;
            const logQ = (findState.logQ || '').trim();
            return `<div class="tm-log-filter">
              <div class="ps-search-row" style="margin:0 0 6px;"><input id="tmLogSearch" type="search" value="${esc(findState.logQ)}" placeholder="${L('🔍 출조 기록 검색 (하천·어종·메모·초성)...', '🔍 Filter trips by stream, fish, memo...', '🔍 記録を検索（河川・魚種・メモ）...')}" aria-label="${L('출조 기록 검색', 'Search field trips', '採集記録検索')}"><button type="button" class="btn btn-sm" data-find-clear-logq="1" aria-label="${L('검색 초기화', 'Clear search', '検索クリア')}" ${logQ ? '' : 'hidden'}>✕</button></div>
              <div class="find-chips" style="margin-bottom:8px;">
                <button type="button" class="find-chip ${!findState.logSys ? 'on' : ''}" data-tameo-log-sys="">${L('전체 수계', 'All rivers', '全水系')}</button>
                ${Object.entries(RIVER_INFO).map(([k, v]) => `<button type="button" class="find-chip ${findState.logSys === k ? 'on' : ''}" data-tameo-log-sys="${k}">${v.name()}</button>`).join('')}
              </div>
            </div>
            <div id="tmLogResults">${renderTripList()}</div>`;
          })() : `<div class="slot-empty">${L('아직 저장된 탐어 출조 기록이 없어요. 첫 출조를 기록하고 나만의 64종 도감을 채워 보세요!', 'No field trips logged yet. Save your first trip to build your 64-species dex!', 'まだ採集記録がありません。最初の記録を保存して64種図鑑を集めましょう！')}</div>`}
        </div>`;
      return;
    }

    if (findState.tab === 'guide') {
      const q = (findState.guideQ || '').trim();
      const protHay = (p) => {
        const sv = state.lang;
        let parts = `${p.sci || ''} ${p.photoQ || ''} ${p.lookKo || ''}`;
        try {
          for (const lg of ['ko', 'en', 'ja']) {
            state.lang = lg;
            parts += ` ${p.name()} ${p.look()} ${p.sys()} ${p.key()}`;
          }
        } finally { state.lang = sv; }
        return parts;
      };
      const renderGuideList = () => {
        const gq = (findState.guideQ || '').trim();
        const filteredProt = PROTECTED_LIST.filter(p => {
          if (!gq) return true;
          const hay = protHay(p);
          return SJ.matchSearch ? SJ.matchSearch(hay, gq) : hay.toLowerCase().includes(gq.toLowerCase());
        });
        if (gq && SJ.searchRank) { const fits = new Map(filteredProt.map(p => [p, SJ.searchRank(p.name(), gq)])); filteredProt.sort((a, b) => fits.get(a) - fits.get(b)); }
        return `<b class="tm-sec-title">🚨 ${L(`멸종위기 보호종 · 천연기념물 퀵 체크 (${filteredProt.length}종)`, `Protected & Natural Monument Quick Check (${filteredProt.length})`, `絶滅危惧保護種・天然記念物 (${filteredProt.length}種)`)}</b>
        <div class="tm-prot-list">${filteredProt.map(p => `<div class="tm-prot-row"><div class="tm-prot-art"><canvas width="180" height="106" data-prot-id="${p.id}" aria-hidden="true"></canvas><span class="tm-grade g-${p.grade === 'I' ? '1' : (p.grade === 'II' ? '2' : 'nm')}">${esc(p.grade === '천연' ? L('천연기념물', 'Monument', '天然記念物') : `${L('멸종위기', 'Class', '絶滅危惧')} ${p.grade}`)}</span></div><div class="tm-prot-info"><div class="tm-prot-top"><b>${esc(p.name())}</b> <small>(${esc(p.sci)})</small></div><div class="tm-prot-meta">${L('닮은 종', 'Look-alike', '似た種')}: <b>${esc(p.look())}</b> · ${esc(p.sys())}</div><div class="tm-prot-key">${esc(p.key())}</div><div class="tm-prot-links"><a href="${naturingPhotoUrl(p.photoQ)}" target="_blank" rel="noopener noreferrer">📷 ${L('네이처링 실물 사진 ↗', 'Field photos (Naturing) ↗', '実物写真 (Naturing) ↗')}</a></div></div></div>`).join('') || `<div class="find-note">${L('검색 결과가 없습니다.', 'No matches.', '一致する項目がありません。')}</div>`}</div>`;
      };
      findState._renderGuideList = renderGuideList;
      body.innerHTML = `${tabsBar}
        <div class="find-warn">⚖️ ${L('멸종위기 야생생물 I·II급 및 천연기념물 포획·채취·사육은 법으로 금지되며(최대 3~5년 이하 징역 또는 3~5천만 원 이하 벌금), 조금이라도 의심되면 사진만 남기고 즉시 그 자리에 방생하세요.', 'Collecting or keeping designated endangered species or natural monuments is strictly illegal in Korea. If in doubt, take a photo and release on the spot.', '韓国の絶滅危惧種・天然記念物の採集・飼育は法律で禁止されています。少しでも疑わしければその場で放流してください。')}</div>
        <div class="ps-search-row" style="margin:8px 0;"><input id="tmGuideSearch" type="search" value="${esc(findState.guideQ)}" placeholder="${L('🔍 보호종·닮은 종·수계·초성 검색 (예: 감돌고기, ㄱㄷㄱㄱ, 금강...)', '🔍 Search protected species, look-alikes, river...', '🔍 保護種・似た種・水系を検索...')}" aria-label="${L('보호종 검색', 'Search protected species', '保護種検索')}"><button type="button" class="btn btn-sm" data-find-clear-guideq="1" aria-label="${L('검색 초기화', 'Clear search', '検索クリア')}" ${q ? '' : 'hidden'}>✕</button></div>
        <div id="tmGuideResults">${renderGuideList()}</div>
        <div class="find-note" id="tmGuideMore" style="margin-top:6px;">※ ${L('이 목록이 보호종의 전부는 아니에요. 모래주사·좀수수치(I급), 큰줄납자루·부안종개·다묵장어·칠성장어·연준모치 등도 잡거나 기를 수 없어요.', 'This is not the full list. Microphysogobio koreensis and Kichulchoia brevifasciata (class I), Acheilognathus majusculus, Iksookimia pumila, lampreys (Lethenteron) and Phoxinus phoxinus are protected in Korea too.', 'これがすべてではありません。モレジュサ・チョムススチ（I級）、クンジュルナプチャル・プアンジョンゲ・スナヤツメ・カワヤツメ・ヨンジュンモチなども採集・飼育できません。')}</div>
        <b class="tm-sec-title" style="margin-top:12px;">📅 ${L('주요 내수면 금어기 · 금지체장', 'Key Closed Seasons & Min Sizes', '主な内水面 禁漁期・体長制限')}</b>
        <div class="tm-info-list">${CLOSED_SEASONS.map(c => `<div class="tm-info-row"><b>${c.sp()}</b><span>${c.rule()}</span></div>`).join('')}</div>
        <div class="find-note" style="margin-top:4px;">※ ${L('지자체·수계·국립공원·상수원보호구역마다 채집 금지 구역과 금어기가 다를 수 있으니 출조 전 관할 고시를 꼭 확인하세요.', 'Protected zones & local fishing bans vary by municipality and national park. Always verify local regulations.', '自治体・国立公園・水源保護区域ごとに規制が異なります。出かける前に必ず確認してください。')}</div>
        <b class="tm-sec-title" style="margin-top:12px;">⛔ ${L('생태계교란 생물 (살아있는 이동 · 재방류 금지)', 'Invasive Species (No Live Transport / No Release)', '生態系かく乱生物（生体移動・再放流禁止）')}</b>
        <div class="tm-info-list">${INVASIVE_LIST.map(v => `<div class="tm-info-row inv"><div class="tm-info-head"><b>${v.name()}</b><a href="${naturingPhotoUrl(v.photoQ)}" target="_blank" rel="noopener noreferrer">📷 ${L('실물 사진 ↗', 'Photos ↗', '実物写真 ↗')}</a></div><span>${v.key()}</span></div>`).join('')}</div>`;
      drawProtectedThumbnails(body);
      return;
    }

    if (findState.tab === 'prep') {
      const checked = prepLoad();
      const doneCnt = TAMEO_PREP_ITEMS.filter(x => checked.has(x.id)).length;
      const isAff = typeof SJ.buyIsAffiliate === 'function' && SJ.buyIsAffiliate('supplies');
      const linkRel = isAff ? 'noopener noreferrer sponsored' : 'noopener noreferrer';
      const linkOf = (q) => typeof SJ.buySearchUrl === 'function' ? SJ.buySearchUrl(q, 'supplies') : `https://www.coupang.com/np/search?q=${encodeURIComponent(q)}`;
      body.innerHTML = `${tabsBar}
        <div class="tm-dex-card">
          <div class="tm-dex-head"><b>🎒 ${L('출조 전 탐어 준비물 체크리스트', 'Field Collecting Gear Checklist', '採集持ち物チェックリスト')}</b><span style="display:inline-flex;align-items:center;gap:8px;"><span><b>${doneCnt}</b> / ${TAMEO_PREP_ITEMS.length}</span>${doneCnt ? `<button type="button" class="btn btn-sm" data-tameo-prep-reset="1">↺ ${L('초기화', 'Reset', 'リセット')}</button>` : ''}</span></div>
          <div class="tm-prep-list">${TAMEO_PREP_ITEMS.map(it => {
            const on = checked.has(it.id);
            return `<div class="tm-prep-row ${on ? 'on' : ''}"><label><input type="checkbox" data-tameo-prep="${it.id}" ${on ? 'checked' : ''}><span><b>${it.name()}</b><small>${it.why()}</small></span></label><a class="btn btn-sm" href="${linkOf(typeof it.q === 'function' ? it.q() : it.q)}" target="_blank" rel="${linkRel}">${L('검색 ↗', 'Shop ↗', '検索 ↗')}</a></div>`;
          }).join('')}</div>
          ${isAff && typeof SJ.buyDisclosure === 'function' ? `<p class="share-note buy-aff" style="margin:8px 0 0;">${SJ.buyDisclosure()}</p>` : ''}
        </div>
        <div class="tl-box tl-warn" style="margin-top:10px;">
          <b>🚗 ${L('탐어 생물 운반 · 폐사 방지 4대 수칙', '4 Rules to Transport Live Fish Safely', '採集生体の運搬・死亡防止 4鉄則')}</b>
          <ul class="tl-ul">
            <li><b>${L('산소 확보 (최우선)', 'Oxygen first', '酸素確保が最優先')}:</b> ${L('쉬리·버들치·퉁가리 등 계류어는 산소 요구량이 매우 높아 휴대용 기포기 없이 30분만 지나도 폐사할 수 있어요.', 'Riffle species (Shiri, minnows, torrent catfish) need high O₂ — always run a battery air pump.', '瀬の魚は酸素要求量が高いため、携帯エアポンプなしでは短時間で弱ります。')}</li>
            <li><b>${L('여름 고수온 차단', 'Block summer heat', '夏の高温対策')}:</b> ${L('주차된 차 안은 40°C를 넘습니다. 채집통을 보냉백에 넣고 수건에 감싼 아이스팩으로 수온을 22~25°C 이하로 지키세요.', 'Parked cars exceed 40°C. Use a cooler bag with a towel-wrapped ice pack to stay at or below 22–25°C.', '夏の車内は高温になります。保冷バッグ＋タオル巻き保冷剤で22〜25°C以下に保ちましょう。')}</li>
            <li><b>${L('육식어 분리 & 소량 채집', 'Separate predators & keep counts low', '肉食魚は分離・少数採集')}:</b> ${L('꺽지·동사리·쏘가리는 이동 중에도 작은 물고기를 공격해요. 한 통에 과밀하지 않게 소량만 데려오세요.', 'Separate predators (Mandarin fish, sleepers) from small fish and avoid overcrowding buckets.', '肉食魚は別容器にし、過密を避けて必要な少数のみ持ち帰りましょう。')}</li>
            <li><b>${L('귀가 후 반드시 점적 물맞댐', 'Slow drip acclimation at home', '帰宅後は必ず点滴水合わせ')}:</b> ${L('계곡물과 집 수돗물(어항물)은 수온·pH 차이가 큽니다. 바로 입수하지 말고 40~60분 천천히 물맞댐하세요.', 'Stream water differs sharply in temp & pH from home tanks. Drip acclimate for 40–60 min.', '川の水と水槽水は水温・pH差が大きいため、40〜60分かけてゆっくり水合わせしましょう。')}</li>
          </ul>
          <p style="margin:8px 0 0;"><button type="button" class="btn btn-sm btn-teal" data-tameo-open-acclim="1">⏱️ ${L('실시간 물맞댐 타이머 열기 ›', 'Open Acclimation Timer ›', '水合わせタイマーを開く ›')}</button></p>
        </div>`;
      return;
    }

    // ---- TAB 1: IDENTIFY & RIVER/HABITAT PREVIEW + 1:1 CONFUSING PAIR COMPARE ----
    const g = FIND_GROUPS.find(x => x.k === findState.group);
    const nameOf = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {});
    const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
    const nAns = Object.keys(findState.q).length, an = findState.an, bxs = findState.box, olNow = an && an.ok && !an.cleared && an.url === findState.url && an.ol && an.ol.length > 11 ? an.ol : null;
    const idQ = (findState.idQ || '').trim().toLowerCase();
    const qKeys0 = Object.keys(findState.q || {});
    const onlyRH0 = !g && !findState.url && !idQ && qKeys0.length > 0 && qKeys0.every(k => k === 'sys' || k === 'hab');
    const photo = !!findState.url, byPhoto = !!(an && an.url === findState.url && an.ok && findState.q.ratio), no = photo ? '' : '3. ';
    const moreOpen = findState.more !== undefined ? findState.more : photo ? (!!an && an.url === findState.url && !byPhoto) : (!onlyRH0 && !!(g || nAns));
    const renderIdList = () => {
      const curQ = (findState.idQ || '').trim().toLowerCase();
      const qKeys = Object.keys(findState.q || {});
      const onlyRH = !g && !findState.url && !curQ && qKeys.length > 0 && qKeys.every(k => k === 'sys' || k === 'hab');
      let curRanked = ((g && !curQ) ? g.ids : FIND_GROUPS.flatMap(x => x.ids)).map((id, i) => ({ id, i, ...findScore(id, findState.q) }));
      if (curQ) {
        curRanked = curRanked.filter(r => {
          const sp = SPECIES.find(x => x.id === r.id) || {};
          const k = FIND_KEY[r.id] || [];
          const hay = `${sp.name?.ko || ''} ${sp.name?.en || ''} ${sp.name?.ja || ''} ${k[0] || ''} ${k[1] || ''} ${k[2] || ''}`;
          return SJ.matchSearch ? SJ.matchSearch(hay, findState.idQ) : hay.toLowerCase().includes(curQ);
        });
      }
      if (curQ && SJ.searchRank) {   // searching: the fish named so come before those whose description only mentions it
        const nm = (r) => { const n = SPECIES.find(x => x.id === r.id)?.name || {}; return [(n.ko || '').replace(/^(토종|한국산)\s*/, ''), n.en, n.ja]; };
        const fits = new Map(curRanked.map(r => [r, SJ.searchRank(nm(r), curQ)])), len = (r) => fits.get(r) < 2 ? nm(r)[0].replace(/\s*\(.*$/, '').length : 0;
        curRanked.sort((a, b) => (fits.get(a) - fits.get(b)) || (len(a) - len(b)) || (a.i - b.i));
      }
      const auto = { pat: findState.autoPat, col: findState.autoCol }, rankVal = (r) => findRank(r, auto);
      if (nAns) curRanked.sort((a, b) => (a.out - b.out) || (rankVal(b) - rankVal(a)) || (Math.round(a.rd * 20) - Math.round(b.rd * 20)) || (a.i - b.i));
      if (onlyRH) curRanked = curRanked.filter(r => !r.out && r.n === r.m);
      else if (!g && !curQ) curRanked = curRanked.slice(0, 12);
      if (!(g || nAns || curQ)) return '';
      return `<b id="findListHead">${curQ ? L(`"${esc(findState.idQ.trim())}" 검색 결과 ${curRanked.length}종`, `${curRanked.length} matches for "${esc(findState.idQ.trim())}"`, `「${esc(findState.idQ.trim())}」の検索結果 ${curRanked.length}種`) : g ? L(`${no}${g.name()} 후보 ${curRanked.length}종`, `${no}${g.name()}: ${curRanked.length} candidates`, `${no}${g.name()} の候補 ${curRanked.length}種`) : onlyRH ? L(`선택한 수계·포인트 출현 어종 ${curRanked.length}종`, `${curRanked.length} species in selected river & habitat`, `選択した水系・ポイントの出現魚種 ${curRanked.length}種`) : L(`${no}64종 가운데 잘 맞는 ${curRanked.length}종`, `${no}The ${curRanked.length} best fits among all 64`, `${no}64種のうちよく合う${curRanked.length}種`)}</b>
        ${g ? `<div class="find-warn">⚠️ ${g.warn()}</div>` : `<div class="find-note">${L('모양 무리를 고르면 닮은 보호종 주의도 함께 보여요.', 'Pick a shape group to also see the protected look-alikes.', '形のグループを選ぶと、似た保護種の注意も表示されます。')}</div>`}
        <div class="find-list">${curRanked.map(r => { const id = r.id, k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || ''; const seen = obsSet.has(id); const protLA = findProtectedLookAlike(id);
          return `<div class="find-card ${r.out ? 'out' : ''}" data-find-id="${id}" data-find-n="${r.n}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${r.m ? `<span class="find-score ${r.n === r.m ? 'full' : ''}">${L('일치', 'Fits', '一致')} ${r.n}/${r.m}</span>` : ''} ${r.sim != null ? `<span class="find-tag">📷 ${L(`실사 닮음 ${r.sim}%`, `Visual ${r.sim}%`, `実写類似 ${r.sim}%`)}</span>` : ''} ${r.out ? `<span class="find-out">${L('이 수계에는 없는 것으로 알려짐', 'Not known from this river system', 'この水系には分布しないとされる')}</span>` : ''} ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''} ${seen ? `<span class="find-tag seen">✓ ${L('관찰됨', 'Observed', '観察済')}</span>` : ''}
            ${protLA ? `<div class="fc-prot-alert">${protLA.pair ? `<button type="button" class="find-chip find-prot-chip" data-find-pair-jump="${protLA.pair.k}">⚠️ ${L(`닮은 보호종 주의: ${protLA.prot.name()} · 1:1 비교 ›`, `Protected look-alike: ${protLA.prot.name()} · Compare ›`, `似た保護種に注意：${protLA.prot.name()}・比較 ›`)}</button>` : `<button type="button" class="find-chip find-prot-chip" data-find-prot-jump="${esc(protLA.prot.name())}">⚠️ ${L(`닮은 보호종 주의: ${protLA.prot.name()} · 법규 보기 ›`, `Protected look-alike: ${protLA.prot.name()} · Rules ›`, `似た保護種に注意：${protLA.prot.name()}・法規 ›`)}</button>`}</div>` : ''}
            ${r.m ? `<div class="fc-why" aria-label="${L('맞는 항목과 다른 항목', 'What fits and what does not', '合う項目と違う項目')}">${r.why.map(([wk, ok]) => `<span class="${ok ? 'ok' : 'no'}" data-why="${wk}">${ok ? '✓' : '✗'} ${FIND_WHY[wk]()}</span>`).join('')}</div>` : ''}
            <div class="fc-key">${k[li] || ''}</div><div class="fc-meta"><span>${L('다 자라면', 'Adult', '成魚')} ${sp.sizeCm || '?'}cm</span><a href="https://www.naturing.net/o/card?observation_name=${encodeURIComponent(id === 'kr_medaka' ? '송사리' : ko.replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, ''))}" target="_blank" rel="noopener noreferrer">${L('네이처링 사진 ↗', 'Naturing ↗', '実物写真 ↗')}</a><button type="button" class="find-chip" data-find-log-add="${id}">＋ ${L('탐어 기록', 'Log catch', '採集記録')}</button><button type="button" class="find-chip" data-find-try="${id}">${L('내 수조에 넣으면? ›', 'In my tank? ›', '水槽に入れると？ ›')}</button></div></div></div>`; }).join('') || `<div class="find-note">${L('일치하는 어종이 없습니다.', 'No matching species.', '一致する魚種がありません。')}</div>`}</div>
        <div class="find-note">${L('보호종 여부는 환경부 멸종위기 야생생물 목록이 기준이며 바뀔 수 있어요. 확실하지 않은 물고기는 잡은 자리에서 바로 놓아주세요.', 'Protected status follows the Ministry of Environment list of endangered wildlife and can change. If you are not sure, release the fish where you caught it.', '保護種かどうかは環境部の絶滅危惧野生生物リストが基準で、変わることがあります。確信が持てない魚は採った場所ですぐ放してください。')}</div>`;
    };
    findState._renderIdList = renderIdList;
    const riverBar = `<div class="tm-quick-river">
      <div class="tm-qr-row"><span>🌊 ${L('수계별 빠른 조회', 'Quick river preview', '水系別クイック検索')}</span><div class="find-chips">${Object.entries(RIVER_INFO).map(([k, v]) => `<button type="button" class="find-chip ${findState.q.sys === k ? 'on' : ''}" data-find-q="sys" data-find-v="${k}">${v.name()}</button>`).join('')}</div></div>
      <div class="tm-qr-row"><span>🪨 ${L('포인트', 'Habitat', 'ポイント')}</span><div class="find-chips">${FIND_QS.find(x => x.k === 'hab').opts.map(o => `<button type="button" class="find-chip ${findState.q.hab === o[0] ? 'on' : ''}" data-find-q="hab" data-find-v="${o[0]}">${o[1]()}</button>`).join('')}</div></div>
      ${findState.q.sys && RIVER_INFO[findState.q.sys] ? `<div class="find-warn" style="margin-top:6px;">🚨 <b>${RIVER_INFO[findState.q.sys].name()} ${L('주의 보호종', 'Protected Watch', '注意保護種')}:</b> ${RIVER_INFO[findState.q.sys].warn()}</div>` : ''}
    </div>`;
    const activePair = FIND_PAIRS.find(p => p.k === findState.pair);
    const pairSide = (side) => {
      if (side.protected) {
        const pr = side.protId ? PROT_BY_ID[side.protId] : null;
        return `<div class="tm-pair-col prot">${pr ? `<canvas width="180" height="106" data-prot-id="${pr.id}" aria-hidden="true"></canvas>` : ''}<div class="tm-pair-badge">🚨 ${L(`보호종 (${side.grade}급)`, `Protected (${side.grade})`, `保護種(${side.grade}級)`)}</div><b>${side.name()}</b><ul>${side.pts().map(x => `<li>${esc(x)}</li>`).join('')}</ul>${pr ? `<a class="tm-pair-photo" href="${naturingPhotoUrl(pr.photoQ)}" target="_blank" rel="noopener noreferrer">📷 ${L('실물 사진 ↗', 'Field photos ↗', '実物写真 ↗')}</a>` : ''}</div>`;
      }
      const sp = SPECIES.find(x => x.id === side.id) || {};
      const ko = ((sp.name || {}).ko || '').replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, '');
      return `<div class="tm-pair-col"><canvas width="180" height="110" data-thumb-kind="fish" data-thumb-id="${side.id}" aria-hidden="true"></canvas><b>${esc(nameOf(side.id))}</b><ul>${side.pts().map(x => `<li>${esc(x)}</li>`).join('')}</ul>${ko ? `<a class="tm-pair-photo" href="${naturingPhotoUrl(ko)}" target="_blank" rel="noopener noreferrer">📷 ${L('실물 사진 ↗', 'Field photos ↗', '実物写真 ↗')}</a>` : ''}</div>`;
    };
    const pairBar = `<details class="tm-pairs-wrap" ${activePair ? 'open' : ''}>
      <summary style="cursor:pointer;font-size:12px;font-weight:800;color:var(--text);">🆚 ${L('헷갈리는 종 · 보호종 1:1 비교', '1:1 Look-alike & Protected Compare', '似た種・保護種 1対1 比較')}${activePair ? ` — ${activePair.title()}` : ''}</summary>
      <div class="find-chips" style="margin-top:6px;">${FIND_PAIRS.map(p => `<button type="button" class="find-chip ${findState.pair === p.k ? 'on' : ''}" data-find-pair="${p.k}">${p.title()}</button>`).join('')}</div>
      ${activePair ? `<div class="tm-pair-grid">${pairSide(activePair.a)}${pairSide(activePair.b)}</div>` : ''}
    </details>`;
    const pick = `
      <b>${L('1. 어떤 모양에 가까운가요?', '1. Which shape is it closest to?', '1. どの形に近いですか？')}</b>
      <div class="find-groups">${FIND_GROUPS.map(x => `<button type="button" class="find-group ${x.k === findState.group ? 'on' : ''}" data-find-group="${x.k}"><canvas width="204" height="132" data-thumb-kind="fish" data-thumb-id="${x.rep}" aria-hidden="true"></canvas><span>${x.name()}</span><small>${x.hint()}</small></button>`).join('')}</div>
      <b>${L('2. 아는 것만 골라 주세요 (선택)', '2. Pick what you know (optional)', '2. 分かるものだけ選んでください（任意）')}</b>
      <div class="find-note">${L('고른 답과 맞는 순서로 후보를 정렬해요. 모르는 항목은 비워 두세요. 한 번 더 누르면 지워져요.', 'Candidates are sorted by how well they fit your answers. Leave blank what you do not know; tap again to clear.', '選んだ答えに合う順に候補を並べます。分からない項目は空のままで。もう一度押すと消えます。')}</div>
      <div class="find-qs">${FIND_QS.map(x => `<div class="find-q"><span>${x.name()}</span><div class="find-chips">${x.opts.map(o => `<button type="button" class="find-chip ${findState.q[x.k] === o[0] ? 'on' : ''}" data-find-q="${x.k}" data-find-v="${o[0]}" aria-pressed="${findState.q[x.k] === o[0]}">${o[1]()}</button>`).join('')}</div></div>`).join('')}</div>`;
    const list = `<div id="tmIdResults">${renderIdList()}</div>`;
    body.innerHTML = `${tabsBar}
      ${findState.editIdx >= 0 ? `<div class="find-warn" style="margin:6px 0;">✏️ ${L(`수정 중인 출조 기록(${esc(findState.draft.date)})에 "+ 탐어 기록" 어종이 추가돼요.`, `Editing saved trip (${esc(findState.draft.date)}) — "+ Log catch" adds to that trip.`, `編集中の採集記録（${esc(findState.draft.date)}）に追加されます。`)}</div>` : ''}
      <div class="find-note">${L('한국 토종 민물고기 64종 가운데 후보를 좁혀, 내 사진과 그림·구별 포인트를 나란히 비교해요. 사진은 기기 밖으로 보내지 않아요.', 'Narrow down among 64 Korean native freshwater fishes on your device — compare your photo, traits, river system, and look-alikes.', '韓国の在来淡水魚64種から候補をしぼり、写真・特徴・水系・似た種を比較できます。写真は端末外へ送信されません。')}</div>
      <div class="ps-search-row" id="tmIdSearchRow" style="margin:6px 0;"><input id="tmIdSearch" type="search" value="${esc(findState.idQ)}" placeholder="${L('🔍 토종어 이름·특징·초성 검색 (예: 쉬리, ㅅㄹ, 납자루, 수염...)', '🔍 Quick search 64 native fishes by name or trait...', '🔍 在来魚64種を名前・特徴でクイック検索...')}" aria-label="${L('토종어 검색', 'Search native fish', '在来魚検索')}"><button type="button" class="btn btn-sm" data-find-clear-idq="1" aria-label="${L('검색 초기화', 'Clear search', '検索クリア')}" ${idQ ? '' : 'hidden'}>✕</button></div>
      ${idQ ? list : ''}
      <div class="find-photo ${findState.url ? 'has' : ''}">${findState.url ? `<div class="find-crop" id="findCrop"><img id="findImg" src="${findState.url}" alt="" draggable="false">${bxs ? `<div id="findBox" class="find-box${olNow ? ' has-ol' : ''}${bxs.x1 > 0.88 ? ' rot-in' : ''}${bxs.hd ? ' fishy' + (bxs.hd < 0 ? ' flip' : '') : ''}" style="left:${(bxs.x0 * 100).toFixed(2)}%;top:${(bxs.y0 * 100).toFixed(2)}%;width:${((bxs.x1 - bxs.x0) * 100).toFixed(2)}%;height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%;transform:rotate(${(bxs.a || 0).toFixed(4)}rad)">${FIND_SIL}<i></i><i></i><i></i><i></i><i class="rot"></i></div>` : ''}${olNow ? findOlSvg(olNow) : ''}</div>` : ''}
        <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 사진 올려서 찾기', '📷 Find with a photo', '📷 写真でさがす')}<input id="findFile" type="file" accept="image/*" hidden></label>${findState.url ? `<button type="button" class="btn btn-sm" data-find-remove-photo="1">✕ ${L('사진 지우기', 'Remove photo', '写真を消す')}</button>` : ''}</div>
      ${findState.url ? `<div class="find-note" id="findCropHint">✂️ ${bxs ? L('노란 틀 안만 측정해요. 틀이 물고기와 어긋나면 모서리를 끌어 맞추고, 비스듬히 찍힌 물고기는 오른쪽 둥근 손잡이를 끌어 틀을 돌리세요. 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. If it is off, drag its corners to fit; for a fish photographed at a slant, drag the round handle on the right to turn the frame. Drag inside it to move it.', '黄色い枠の中だけを測ります。ずれていたら角をドラッグして合わせ、斜めに写った魚は右の丸いつまみをドラッグして枠を回してください。枠の中をドラッグすると動かせます。') : L('사진에서 물고기의 주둥이부터 꼬리 끝까지 손가락으로 그으면 물고기 모양 틀이 그 위에 놓여요. 물고기를 한 번만 터치해도 틀이 맞춰 생겨요. 어긋나면 모서리와 둥근 손잡이로 고칠 수 있어요.', 'Draw a stroke on the photo from the snout of the fish to the tip of its tail and a fish-shaped frame is laid along it. A single touch on the fish also fits a frame. If it is off, adjust it with the corners and the round handle.', '写真の魚の口先から尾の先まで指でなぞると、魚の形の枠がその上に置かれます。魚を一度タッチするだけでも枠が合わせて出ます。ずれていたら角と丸いつまみで直せます。')} ${bxs ? `<button type="button" class="find-chip" data-find-clear-box="1">${L('틀 지우기', 'Remove frame', '枠を消す')}</button>` : ''}</div>` : ''}
      ${an && !an.cleared && an.url === findState.url ? `<div id="findAuto" class="find-auto ${an.ok ? '' : 'fail'}">${an.ok && an.busy && !an.box ? `<div id="findBusy">⚠️ ${L('배경에 물고기와 비슷한 색이 많아 잘못 읽었을 수 있어요. 사진의 물고기를 한 번 눌러 노란 틀이 맞는지 확인해 주세요.', 'The background has many colours like the fish, so this may be misread. Tap the fish in the photo and check that the yellow frame fits it.', '背景に魚と似た色が多く、読み違えているかもしれません。写真の魚を一度タップして、黄色い枠が合っているか確認してください。')}</div>` : ''}${an.ok
        ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${an.guess ? L('물고기 윤곽을 가려내지 못했어요. 모서리를 끌어 틀의 두께를 물고기의 등에서 배까지 맞춰 주면 체형을 잴 수 있어요: ', 'the outline could not be picked out. Drag a corner so the frame is as deep as the fish from back to belly, and its shape can be measured: ', '輪郭を見分けられませんでした。角をドラッグして枠の厚さを魚の背から腹までに合わせると、体形を測れます：') : an.byBox ? L('물고기 윤곽을 가려내지 못해 노란 틀의 가로세로 비율로 쟀어요(틀을 물고기에 맞추면 정확해져요): ', 'the outline could not be picked out, so the yellow frame itself was measured (fit the frame to the fish for a better reading): ', '輪郭を見分けられなかったため、黄色い枠の縦横比で測りました（枠を魚に合わせると正確になります）：') : an.box ? L('노란 틀 안에서: ', 'inside the yellow frame: ', '黄色い枠の中で：') : ''}${an.guess ? '' : L(`몸 길이가 높이의 약 ${an.ratio.toFixed(1)}배`, `body about ${an.ratio.toFixed(1)} times as long as deep`, `体長が体高の約${an.ratio.toFixed(1)}倍`)}${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS.find(x => x.k === 'pat').opts.find(o => o[0] === an.pat)[1]()}` : ''}${an.tone ? ` · ${L('몸 색', 'colour', '体色')}: ${FIND_QS.find(x => x.k === 'col').opts.find(o => o[0] === an.tone)[1]()}` : ''}${an.fin ? ` · ${L('지느러미: 주황·빨강', 'fins: orange or red', 'ひれ：オレンジ・赤')}` : ''}${an.sig ? ` · ${L('64종 실사 유사도 비교 반영', 'matched against 64 photoreal references', '実写64種との類似度を反映')}` : ''}. ${L('이 값으로 후보를 정렬했어요. 틀렸으면 아래 답을 직접 고치세요.', 'The candidates are sorted with these. If it is wrong, correct the answers below.', 'この値で候補を並べました。違っていたら下の答えを直してください。')} ${findState.q.ratio ? `<button type="button" class="find-chip" data-find-clear-photo="1">${L('분석 지우기', 'Clear analysis', '分析を消す')}</button>` : ''}`
        : an.box ? `🔎 ${L('노란 틀이 물고기 모양(길쭉한 모양)이 아니에요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 맞추고, 비스듬한 물고기는 둥근 손잡이로 틀을 돌려 주세요. 아래 질문은 직접 고를 수 있어요.', 'The yellow frame is not fish-shaped (longer than deep). Drag its corners so it fits the fish from snout to tail tip and from back to belly, and turn it with the round handle for a slanted fish. You can still answer the questions below.', '黄色い枠が魚の形（細長い形）ではありません。角をドラッグして、頭の先から尾の先まで、背から腹まで合わせ、斜めの魚は丸いつまみで枠を回してください。下の質問は自分で選べます。')}`
        : `🔎 ${L('사진에서 물고기를 가려내지 못했어요. 사진에서 물고기를 터치해 노란 틀로 직접 지정해 보세요.', 'The fish could not be told from the background. Try touching the fish in the photo and fitting the yellow frame to it yourself.', '写真から魚を見分けられませんでした。写真の魚をタッチして、黄色い枠で範囲を指定してみてください。')} ${L(' 관찰통·손바닥·흰 통처럼 배경이 단순한 곳에서 물고기가 가운데 오게 찍으면 잘 돼요. 아래 질문은 직접 고를 수 있어요.', 'A plain background (viewing box, palm, white tray) with the fish in the middle works best. You can still answer the questions below.', '観察ケース・手のひら・白い容器など単純な背景で、魚が中央に来るように撮るとうまくいきます。下の質問は自分で選べます。')}`}</div>` : ''}
      ${riverBar}
      ${onlyRH0 ? list : ''}
      ${pairBar}
      ${idQ || onlyRH0 ? `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${L('모양·입수염·무늬·크기로 더 좁혀 보기', 'Narrow further by shape, barbels, pattern & size', '形・ひげ・模様・大きさでさらに絞る')}</summary>${pick}</details>` : (photo ? list + `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${byPhoto ? L('찾는 물고기가 없나요? 모양과 특징을 골라 비슷한 종을 찾아보세요', 'Not there? Pick a shape and traits to look for similar fishes', '見つかりませんか？形と特徴を選んで似た種をさがしましょう') : L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${L('모양·입수염·무늬·크기로 더 좁혀 보기', 'Narrow further by shape, barbels, pattern & size', '形・ひげ・模様・大きさでさらに絞る')}</summary>${pick}</details>` + list)}`;
    SJ.drawAllThumbnails(body);
    drawProtectedThumbnails(body);
    if (bxs) {
      const syncRotIn = () => {
        const cropEl = document.getElementById('findCrop'), boxEl = document.getElementById('findBox');
        if (cropEl && boxEl) boxEl.classList.toggle('rot-in', rotShouldBeIn(bxs, cropEl.getBoundingClientRect()));
      };
      syncRotIn();
      const imEl = document.getElementById('findImg');
      if (imEl && !imEl.complete) imEl.addEventListener('load', syncRotIn, { once: true });
    }
    // a new photo: analyse it once it has loaded, fill in what the visitor has not answered, and sort again
    const im = document.getElementById('findImg');
    if (im && (!findState.an || findState.an.url !== findState.url)) {
      const url = findState.url, run = () => { if (findState.url !== url || (findState.an && findState.an.url === url)) return;
        if (im.naturalWidth < 48 || im.naturalHeight < 48) { onErr(L('사진이 너무 작아요. 더 큰 사진을 올려 주세요', 'This image is too small. Please choose a larger photo', '画像が小さすぎます。もっと大きい写真を選んでください')); return; }   // nothing to look at or to mark in a picture of a few pixels
        let a = { ok: false }; try { a = findAnalyze(im, findState.box, !!findState.loose); } catch (_) {}
        if (findState.loose && a.ok && !a.byBox && a.fit) findState.box = { ...a.fit, ...(findState.box && findState.box.hd ? { hd: findState.box.hd } : {}) }; findState.loose = false;
        findState.an = { ...a, url };
        if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }   // what an earlier reading filled in does not outlive it
        if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; }
        delete findState.q.fin;
        delete findState.q.sig;
        const guess = !!(a.ok && a.byBox && findState.box && findState.box.gd); if (guess) findState.an.guess = true;   // a frame laid along a stroke has no measured depth: its own proportion says nothing about the fish
        if (a.ok) { if (a.fin) findState.q.fin = 'w'; if (guess) delete findState.q.ratio; else findState.q.ratio = a.ratio; if (a.sig) findState.q.sig = a.sig; if (a.pat && !findState.q.pat) { findState.q.pat = a.pat; findState.autoPat = true; } if (a.tone && !findState.q.col) { findState.q.col = a.tone; findState.autoCol = true; } } else delete findState.q.ratio;
        window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0, box: findState.box ? 1 : 0 }); renderFind(); };
      const onErr = (why) => {
        if (findState.url !== url) return;
        try { URL.revokeObjectURL(url); } catch (_) {}
        findState.url = null; findState.an = null; findState.box = null;
        delete findState.q.fin; delete findState.q.ratio; delete findState.q.sig;
        showToast(typeof why === 'string' ? why : L('사진을 열지 못했어요. iPhone HEIC 파일이라면 JPG/PNG로 저장하거나 스크린샷을 올려 주세요', 'Could not open this image. If it is an HEIC file, convert to JPG/PNG or upload a screenshot', '画像を読み込めませんでした。HEIC形式の場合はJPG/PNGに変換してお試しください'), 'warn');
        renderFind();
      };
      if (im.complete && im.naturalWidth) run();
      else { im.addEventListener('load', run, { once: true }); im.addEventListener('error', onErr, { once: true }); }
    }
  }
  function initFind() {
    const m = document.getElementById('findModal'); if (!m) return;
    window.addEventListener('storage', (e) => { if (e.key === TAMEO_KEY && findState.tab === 'log' && m.classList.contains('open')) renderFind(); });   // trips are deleted by their place in the list: keep it as another window left it
    document.addEventListener('click', (e) => { if (e.target.closest('[data-find-open]')) { window.sjTrack?.('find_open'); renderFind(); m.classList.add('open'); } });
    m.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-find-tab]');
      if (tabBtn) { findState.tab = tabBtn.dataset.findTab; renderFind(); return; }
      const protJump = e.target.closest('[data-find-prot-jump]');
      if (protJump) {
        findState.tab = 'guide';
        findState.guideQ = protJump.dataset.findProtJump || '';
        renderFind();
        m.querySelector('#tmGuideResults')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      const pairJump = e.target.closest('[data-find-pair-jump]');
      if (pairJump) {
        findState.pair = pairJump.dataset.findPairJump;
        renderFind();
        m.querySelector('.tm-pairs-wrap')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      const pairBtn = e.target.closest('[data-find-pair]');
      if (pairBtn) { findState.pair = findState.pair === pairBtn.dataset.findPair ? null : pairBtn.dataset.findPair; renderFind(); return; }
      const warnProtectedKeep = (sid) => {
        const koWith = (s) => {
          const t = String(s || '').replace(/\s*\([^)]*\)\s*$/g, '').replace(/[^가-힣]+$/g, '');
          const c = t ? t.charCodeAt(t.length - 1) : 0;
          return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0) ? '과' : '와';
        };
        const hit = findProtectedLookAlike(sid);
        if (hit && hit.prot) {
          const pName = hit.prot.name();
          showToast(L(`🚨 보호종 · ${pName}${koWith(pName)} 닮은 어종이에요! 확실히 구분되지 않으면 방생해 주세요`, `🚨 Look-alike of protected ${pName}! Release if not 100% certain`, `🚨 保護種・${pName}に似た種です！確信が持てない場合は放流してください`), 'warn');
        }
      };
      const logAdd = e.target.closest('[data-find-log-add]');
      if (logAdd) {
        const sid = logAdd.dataset.findLogAdd;
        if (ALL_FIND_SET.has(sid)) {
          const ex = findState.draft.fish.find(f => f.id === sid && !f.keep);
          if (ex) ex.n = Math.min(99, ex.n + 1);
          else findState.draft.fish.push({ id: sid, n: 1, keep: false });
          if (findState.q.sys && findState.editIdx < 0 && findState.draft.fish.length <= 1) findState.draft.sys = findState.q.sys;
          if (!findState.draft.photo) {
            const im = document.getElementById('findImg');
            const carried = compressImageEl(im);
            if (carried) findState.draft.photo = carried;
          }
          saveDraft();
          showToast(L(`📓 탐어 일지 초안에 담았어요! [탐어 일지] 탭에서 저장하면 도감에도 반영돼요`, `📓 Added to your trip draft! Save it in the Field Log tab to stamp your dex.`, `📓 採集日誌の下書きに追加しました！保存すると図鑑にも反映されます`), 'ok', {
            label: L('일지 열기', 'Open Log', '日誌を開く'),
            fn: () => { openFindTab('log'); }
          });
          renderFind();
        }
        return;
      }
      const dexBtn = e.target.closest('[data-tameo-dex]');
      if (dexBtn) {
        const sid = dexBtn.dataset.tameoDex, d = tameoLoad();
        const idx = d.dex.indexOf(sid);
        const inTrips = (d.trips || []).some(tr => (tr.fish || []).some(f => f.id === sid));
        if (idx >= 0) {
          if (inTrips) {
            showToast(L('📓 출조 기록에 포함된 어종이에요 — 해당 출조 기록을 수정·삭제하면 도감에서도 해제돼요', '📓 Logged in a saved field trip — edit or delete that trip to uncheck this stamp', '📓 採集記録に含まれる魚種です — 記録を編集または削除すると解除されます'));
            return;
          }
          d.dex.splice(idx, 1);
        } else if (inTrips) {
          showToast(L('📓 출조 기록에 포함된 어종이에요 — 해당 출조 기록을 수정·삭제하면 도감에서도 해제돼요', '📓 Logged in a saved field trip — edit or delete that trip to uncheck this stamp', '📓 採集記録に含まれる魚種です — 記録を編集または削除すると解除されます'));
          return;
        } else {
          d.dex.push(sid);
        }
        tameoSave(d); findState.dexOpen = true; renderFind(); return;
      }
      if (e.target.closest('[data-tameo-draft-add]')) {
        const sid = document.getElementById('tmSpPick')?.value;
        const n = Math.max(1, Math.min(99, Math.round(Number(document.getElementById('tmSpN')?.value) || 1)));
        const keep = document.getElementById('tmSpKeep')?.value === '1';
        if (ALL_FIND_SET.has(sid)) {
          const ex = findState.draft.fish.find(f => f.id === sid && f.keep === keep);
          if (ex) ex.n = Math.min(99, ex.n + n); else findState.draft.fish.push({ id: sid, n, keep });
          if (keep) warnProtectedKeep(sid);
          saveDraft();
          renderFind();
        }
        return;
      }
      const dtog = e.target.closest('[data-tameo-draft-toggle]');
      if (dtog) {
        const idx = Number(dtog.dataset.tameoDraftToggle);
        const f = findState.draft.fish[idx];
        if (f) {
          f.keep = !f.keep;
          const dupIdx = findState.draft.fish.findIndex((o, j) => j !== idx && o.id === f.id && o.keep === f.keep);
          if (dupIdx >= 0) {
            findState.draft.fish[dupIdx].n = Math.min(99, (findState.draft.fish[dupIdx].n || 1) + (f.n || 1));
            findState.draft.fish.splice(idx, 1);
          }
          if (f.keep) warnProtectedKeep(f.id);
          saveDraft();
          renderFind();
        }
        return;
      }
      const ddec = e.target.closest('[data-tameo-draft-dec]');
      if (ddec) {
        const idx = Number(ddec.dataset.tameoDraftDec), f = findState.draft.fish[idx];
        if (f) { if (f.n > 1) f.n--; else findState.draft.fish.splice(idx, 1); saveDraft(); renderFind(); }
        return;
      }
      const dinc = e.target.closest('[data-tameo-draft-inc]');
      if (dinc) {
        const f = findState.draft.fish[Number(dinc.dataset.tameoDraftInc)];
        if (f) { f.n = Math.min(99, (f.n || 1) + 1); saveDraft(); renderFind(); }
        return;
      }
      const ddel = e.target.closest('[data-tameo-draft-del]');
      if (ddel) { findState.draft.fish.splice(Number(ddel.dataset.tameoDraftDel), 1); saveDraft(); renderFind(); return; }
      const placeIdResults = (res) => {
        const hasQ = !!(findState.idQ || '').trim();
        const sRow = document.getElementById('tmIdSearchRow');
        const moreEl = document.getElementById('findMore');
        const riverEl = m.querySelector('.tm-quick-river');
        const qKeys = Object.keys(findState.q || {}).filter(k => findState.q[k] != null && k !== 'sig' && k !== 'fin');
        const isOnlyRH = !findState.group && !findState.url && qKeys.length > 0 && qKeys.every(k => k === 'sys' || k === 'hab');
        if (hasQ && sRow && sRow.parentNode) sRow.after(res);
        else if (isOnlyRH && riverEl && riverEl.parentNode) riverEl.after(res);
        else if (moreEl && moreEl.parentNode) { if (findState.url) moreEl.before(res); else moreEl.after(res); }
      };
      if (e.target.closest('[data-find-clear-idq]')) {
        findState.idQ = '';
        const inp = document.getElementById('tmIdSearch'); if (inp && inp.parentNode) { inp.value = ''; inp.focus(); }
        const clr = m.querySelector('[data-find-clear-idq]'); if (clr) clr.hidden = true;
        const res = document.getElementById('tmIdResults');
        if (res && res.parentNode && findState._renderIdList) {
          placeIdResults(res);
          res.innerHTML = findState._renderIdList();
          SJ.drawAllThumbnails(res);
        } else renderFind();
        return;
      }
      if (e.target.closest('[data-find-clear-guideq]')) {
        findState.guideQ = '';
        const inp = document.getElementById('tmGuideSearch'); if (inp && inp.parentNode) { inp.value = ''; inp.focus(); }
        const clr = m.querySelector('[data-find-clear-guideq]'); if (clr) clr.hidden = true;
        const res = document.getElementById('tmGuideResults');
        if (res && res.parentNode && findState._renderGuideList) { res.innerHTML = findState._renderGuideList(); drawProtectedThumbnails(res); } else renderFind();
        return;
      }
      if (e.target.closest('[data-find-clear-logq]')) {
        findState.logQ = '';
        const inp = document.getElementById('tmLogSearch'); if (inp && inp.parentNode) { inp.value = ''; inp.focus(); }
        const clr = m.querySelector('[data-find-clear-logq]'); if (clr) clr.hidden = true;
        const res = document.getElementById('tmLogResults');
        if (res && res.parentNode && findState._renderTripList) { res.innerHTML = findState._renderTripList(); } else renderFind();
        return;
      }
      const lsys = e.target.closest('[data-tameo-log-sys]');
      if (lsys) {
        findState.logSys = lsys.dataset.tameoLogSys || '';
        renderFind(); return;
      }
      if (e.target.closest('[data-tameo-prep-reset]')) {
        const prev = [...prepLoad()];
        if (!prev.length) return;
        if (!prepSave(new Set())) return;
        renderFind();
        showToast(L('↺ 탐어 준비물 체크를 모두 비웠어요', '↺ Cleared all prep checkboxes', '↺ 持ち物チェックをすべてリセットしました'), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => { if (!prepSave(new Set(prev))) return; renderFind(); showToast(L('↩ 체크리스트를 복구했어요', '↩ Restored checklist', '↩ チェックを復元しました'), 'ok'); }
        });
        return;
      }
      if (e.target.closest('[data-tameo-photo-clear]')) { findState.draft.photo = ''; saveDraft(); renderFind(); return; }
      if (e.target.closest('[data-tameo-prune-photos]')) {
        const res = typeof SJ.clearTameoPhotos === 'function' ? SJ.clearTameoPhotos() : { count: 0, freedKb: 0, restore: null };
        if (res.count) showToast(L(`🧹 현장 사진 ${res.count}장(${res.freedKb} KB)을 비웠어요 · 출조 기록과 도감은 그대로 유지돼요`, `🧹 Cleared ${res.count} photo(s) (${res.freedKb} KB) · trips & dex kept`, `🧹 写真${res.count}枚(${res.freedKb} KB)を削除しました・記録と図鑑は保持されます`), 'ok', res.restore ? {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => { if (res.restore()) { renderFind(); SJ.renderSlotsModal?.(); showToast(L('↩ 탐어 사진을 복구했어요', '↩ Field photos restored', '↩ 採集写真を復元しました'), 'ok'); } }
        } : null);
        renderFind(); return;
      }
      if (e.target.closest('[data-tameo-edit-cancel]')) {
        const back = endEdit();
        saveDraft();
        renderFind(); if (back) showToast(L('✍️ 쓰던 기록을 다시 열었어요', '✍️ The trip you were writing is back', '✍️ 書きかけの記録を開き直しました'), 'ok'); return;
      }
      if (e.target.closest('[data-tameo-save]')) {
        const dr = findState.draft;
        const dIn = document.getElementById('tmDate'), sIn = document.getElementById('tmSys'), pIn = document.getElementById('tmPlace'), tIn = document.getElementById('tmTemp'), mIn = document.getElementById('tmMemo');
        if (dIn && dIn.value) dr.date = dIn.value;
        if (sIn && sIn.value) dr.sys = sIn.value;
        if (pIn && typeof pIn.value === 'string') dr.place = pIn.value;
        if (tIn && typeof tIn.value === 'string') dr.temp = tIn.value;
        if (mIn && typeof mIn.value === 'string') dr.memo = mIn.value;
        if (!dr.fish.length) return;
        const date = /^\d{4}-\d{2}-\d{2}$/.test(dr.date) ? dr.date : todayIso();
        const place = SJ.noTags(String(dr.place || '').trim()).slice(0, 40);
        const memo = SJ.noTags(String(dr.memo || '').trim()).slice(0, 120);
        let tempN = null;
        if (dr.temp !== '' && dr.temp != null) {
          const rawT = Number(dr.temp);
          if (state.lang === 'en') {
            if (!Number.isFinite(rawT) || rawT < 32 || rawT > 104) {
              showToast(L('⚠️ 수온 범위를 확인해 주세요', '⚠️ Enter stream temperature between 32–104°F', '⚠️ 水温の範囲を確認してください'), 'warn');
              return;
            }
            tempN = Math.round(((rawT - 32) * 5 / 9) * 10) / 10;
          } else {
            if (!Number.isFinite(rawT) || rawT < 0 || rawT > 40) {
              showToast(L('⚠️ 수온은 0~40°C 범위로 입력해 주세요', '⚠️ Enter stream temperature between 0–40°C', '⚠️ 水温は0〜40°Cの範囲で入力してください'), 'warn');
              return;
            }
            tempN = Math.round(rawT * 10) / 10;
          }
        }
        const d = tameoLoad();
        const resolvedIdx = findState.editId ? d.trips.findIndex(t => t && t.id === findState.editId) : findState.editIdx;
        const wasEdit = resolvedIdx >= 0 && resolvedIdx < d.trips.length;
        if (!wasEdit && d.trips.length >= MAX_TRIPS) { showToast(L(`⚠️ 탐어 일지는 ${MAX_TRIPS}개까지 저장돼요. 오래된 기록을 지운 뒤 다시 저장해 주세요 — 쓰던 내용은 그대로 있어요`, `⚠️ The field log holds ${MAX_TRIPS} trips. Delete an old one, then save again — what you wrote is still here`, `⚠️ 採集日誌は${MAX_TRIPS}件までです。古い記録を削除してからもう一度保存してください（入力内容は残っています）`), 'warn'); return; }
        if (date > todayIso()) { showToast(L('⚠️ 아직 오지 않은 날짜예요. 날짜를 확인해 주세요', '⚠️ That date has not come yet. Please check the date', '⚠️ まだ来ていない日付です。日付を確認してください'), 'warn'); return; }
        const rec = { id: wasEdit && d.trips[resolvedIdx]?.id ? d.trips[resolvedIdx].id : ('tm_' + Date.now()), date, sys: dr.sys || 'h', place, temp: tempN, fish: dr.fish.map(f => ({ id: f.id, n: f.n, keep: !!f.keep })) };
        if (memo) rec.memo = memo;
        if (dr.photo && /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(dr.photo) && dr.photo.length <= 95000) rec.photo = dr.photo;
        if (wasEdit) d.trips[resolvedIdx] = rec;
        else d.trips.unshift(rec);
        d.trips.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
        if (!tameoSave(d)) return;
        const back = endEdit(dr.sys || 'h');
        saveDraft();
        showToast(back ? L('✅ 저장했어요 · 쓰던 기록을 다시 열었어요', '✅ Saved · the trip you were writing is back', '✅ 保存しました · 書きかけの記録を開き直しました') : wasEdit ? L('✅ 탐어 출조 기록을 수정했어요!', '✅ Field trip updated!', '✅ 採集記録を更新しました！') : L('✅ 탐어 출조 기록을 저장했어요!', '✅ Field trip saved!', '✅ 採集記録を保存しました！'), 'ok');
        renderFind(); return;
      }
      const trEdit = e.target.closest('[data-tameo-trip-edit]');
      if (trEdit) {
        const ti = Number(trEdit.dataset.tameoTripEdit), tr = tameoLoad().trips[ti];
        if (tr) {
          if (findState.editIdx < 0 && !findState.editId && draftHasText(findState.draft)) findState.stash = findState.draft;   // a new trip was being written: put it aside, not away
          findState.editIdx = ti;
          findState.editId = tr.id || null;
          const editTemp = tr.temp != null ? String(state.lang === 'en' ? Math.round((tr.temp * 9 / 5 + 32) * 10) / 10 : tr.temp) : '';
          findState.draft = { date: tr.date || todayIso(), sys: tr.sys || 'h', place: tr.place || '', temp: editTemp, tempUnit: curTempUnit(), memo: tr.memo || '', photo: tr.photo || '', fish: (tr.fish || []).map(f => ({ id: f.id, n: f.n, keep: !!f.keep })) };
          saveDraft();
          renderFind();
          const card = m.querySelector('.modal-card'); if (card) card.scrollTop = 0;
        }
        return;
      }
      const trDel = e.target.closest('[data-tameo-trip-del]');
      if (trDel) {
        const ti = Number(trDel.dataset.tameoTripDel);
        const d = tameoLoad();
        const removed = d.trips[ti];
        if (!removed) return;
        d.trips.splice(ti, 1); tameoSave(d);
        if ((findState.editId && removed.id === findState.editId) || (!findState.editId && findState.editIdx === ti)) {
          endEdit();
        } else if (findState.editId) {
          findState.editIdx = d.trips.findIndex(t => t && t.id === findState.editId);
        } else if (findState.editIdx > ti) {
          findState.editIdx--;
        }
        saveDraft();
        renderFind();
        showToast(L(`🗑️ ${removed.date}${removed.place ? ` (${removed.place})` : ''} 출조 기록을 삭제했어요`, `🗑️ Deleted trip (${removed.date})`, `🗑️ ${removed.date}の記録を削除しました`), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => {
            const cur = tameoLoad();
            cur.trips.splice(Math.min(ti, cur.trips.length), 0, removed);
            cur.trips.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
            if (!tameoSave(cur)) return;
            if (findState.editId) {
              findState.editIdx = cur.trips.findIndex(t => t && t.id === findState.editId);
              saveDraft();
            }
            renderFind();
            showToast(L('↩ 출조 기록을 복구했어요', '↩ Field trip restored', '↩ 採集記録を復元しました'), 'ok');
          }
        });
        return;
      }
      const trPng = e.target.closest('[data-tameo-png]');
      if (trPng) {
        const tr = tameoLoad().trips[Number(trPng.dataset.tameoPng)];
        if (!tr) return;
        const finishPng = (imgObj) => {
          try {
            const cv = buildTameoCardPng(tr, imgObj);
            const fname = `sujoda-tameo-${tr.date}.png`;
            const dlUrl = (href, revoke) => {
              const a = document.createElement('a'); a.href = href; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
              if (revoke) setTimeout(() => { try { URL.revokeObjectURL(href); } catch (_) {} }, 1500);
              showToast(L('🖼️ 탐어 리포트 카드 PNG를 저장했어요! 카페·블로그에 올려 보세요', '🖼️ Saved field trip PNG card!', '🖼️ 採集レポートカードPNGを保存しました！'), 'ok');
            };
            if (typeof cv.toBlob === 'function') {
              cv.toBlob(async (blob) => {
                if (!blob) { dlUrl(cv.toDataURL('image/png'), false); return; }
                try {
                  const isTouch = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
                  const file = typeof File === 'function' ? new File([blob], fname, { type: 'image/png' }) : null;
                  if (!(isTouch && file && navigator.canShare?.({ files: [file] })) && SJ.showToKeep?.(blob)) return;
                  if (isTouch && file && navigator.canShare?.({ files: [file] }) && typeof navigator.share === 'function') {
                    await navigator.share({ files: [file], title: fname });
                    return;
                  }
                } catch (err) {
                  if (err && err.name === 'AbortError') return;
                }
                if (SJ.showToKeep?.(blob)) return;   // the share was refused inside another app, where a download goes nowhere
                dlUrl(URL.createObjectURL(blob), true);
              }, 'image/png');
            } else {
              dlUrl(cv.toDataURL('image/png'), false);
            }
          } catch (_) { showToast(L('카드 이미지를 만들지 못했어요', 'Could not create PNG card', 'カード画像を作成できませんでした'), 'warn'); }
        };
        if (tr.photo) {
          const im = new Image();
          im.onload = () => finishPng(im);
          im.onerror = () => finishPng(null);
          im.src = tr.photo;
        } else finishPng(null);
        return;
      }
      const trCopy = e.target.closest('[data-tameo-copy]');
      if (trCopy) {
        const tr = tameoLoad().trips[Number(trCopy.dataset.tameoCopy)];
        if (!tr) return;
        const txt = buildTameoCafeText(tr);
        const okMsg = L('📋 카페·블로그용 탐어 후기 글을 복사했어요!', '📋 Field trip report copied!', '📋 投稿用レポートをコピーしました！');
        const failMsg = L('복사하지 못했어요. 브라우저 권한을 확인해 주세요', 'Could not copy — check browser permissions', 'コピーできませんでした');
        const fallbackCopy = () => {
          let ok = false;
          try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = !!document.execCommand?.('copy'); ta.remove(); } catch (_) {}
          showToast(ok ? okMsg : failMsg, ok ? 'ok' : 'warn');
        };
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(() => showToast(okMsg, 'ok')).catch(fallbackCopy);
        else fallbackCopy();
        return;
      }
      const trTank = e.target.closest('[data-tameo-tank]');
      if (trTank) {
        const tr = tameoLoad().trips[Number(trTank.dataset.tameoTank)];
        if (tr) applyTameoToTank(tr);
        return;
      }
      if (e.target.closest('[data-tameo-open-acclim]')) {
        m.classList.remove('open');
        if (SJ.isAcclimIdle?.()) SJ.acclimSetMode?.('drip');
        SJ.openToolsModal?.('acclimate');
        return;
      }
      const gb = e.target.closest('[data-find-group]');
      if (gb) { findState.group = findState.group === gb.dataset.findGroup ? null : gb.dataset.findGroup; window.sjTrack?.('find_group', { group: findState.group }); renderFind(); const h = document.getElementById('findListHead'); if (h) h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const tb = e.target.closest('[data-find-try]');
      if (tb) { window.sjTrack?.('find_try', { id: tb.dataset.findTry }); m.classList.remove('open'); SJ.openDetailModal('fish', tb.dataset.findTry, { returnTo: 'find' }); return; }
      if (e.target.closest('[data-find-clear-box]')) { findState.box = null; findState.an = null; renderFind(); return; }
      if (e.target.closest('[data-find-remove-photo]')) {
        if (findState.url) { try { URL.revokeObjectURL(findState.url); } catch (_) {} }
        findState.url = null; findState.an = null; findState.box = null;
        delete findState.q.ratio; delete findState.q.fin; delete findState.q.sig;
        if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }
        if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; }
        renderFind(); return;
      }
      if (e.target.closest('[data-find-clear-photo]')) { findState.an = { ok: false, cleared: true, url: findState.url }; delete findState.q.ratio; delete findState.q.fin; delete findState.q.sig; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); return; }
      const qb = e.target.closest('[data-find-q]');
      if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (k === 'pat') findState.autoPat = false; if (k === 'col') findState.autoCol = false; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v; window.sjTrack?.('find_q', { q: k }); renderFind(); return; }
      if (e.target === m) m.classList.remove('open');
    });
    m.addEventListener('input', (e) => {
      if (e.target.id === 'tmIdSearch') {
        findState.idQ = e.target.value;
        const hasQ = !!e.target.value.trim();
        const clr = m.querySelector('[data-find-clear-idq]'); if (clr) clr.hidden = !hasQ;
        const res = document.getElementById('tmIdResults');
        const sRow = document.getElementById('tmIdSearchRow');
        const moreEl = document.getElementById('findMore');
        const riverEl = m.querySelector('.tm-quick-river');
        const qKeys = Object.keys(findState.q || {}).filter(k => findState.q[k] != null && k !== 'sig' && k !== 'fin');
        const isOnlyRH = !findState.group && !findState.url && qKeys.length > 0 && qKeys.every(k => k === 'sys' || k === 'hab');
        if (res && res.parentNode && findState._renderIdList) {
          if (hasQ && sRow && sRow.parentNode) sRow.after(res);
          else if (isOnlyRH && riverEl && riverEl.parentNode) riverEl.after(res);
          else if (!hasQ && moreEl && moreEl.parentNode) { if (findState.url) moreEl.before(res); else moreEl.after(res); }
          res.innerHTML = findState._renderIdList();
          SJ.drawAllThumbnails(res);
        } else renderFind();
        return;
      }
      if (e.target.id === 'tmGuideSearch') {
        findState.guideQ = e.target.value;
        const clr = m.querySelector('[data-find-clear-guideq]'); if (clr) clr.hidden = !e.target.value.trim();
        const res = document.getElementById('tmGuideResults');
        if (res && res.parentNode && findState._renderGuideList) { res.innerHTML = findState._renderGuideList(); drawProtectedThumbnails(res); } else renderFind();
        return;
      }
      if (e.target.id === 'tmLogSearch') {
        findState.logQ = e.target.value;
        const clr = m.querySelector('[data-find-clear-logq]'); if (clr) clr.hidden = !e.target.value.trim();
        const res = document.getElementById('tmLogResults');
        if (res && res.parentNode && findState._renderTripList) { res.innerHTML = findState._renderTripList(); } else renderFind();
        return;
      }
      if (e.target.id === 'tmDate') { findState.draft.date = e.target.value; saveDraft(); }
      if (e.target.id === 'tmPlace') { findState.draft.place = e.target.value; saveDraft(); }
      if (e.target.id === 'tmTemp') { findState.draft.temp = e.target.value; findState.draft.tempUnit = curTempUnit(); saveDraft(); }
      if (e.target.id === 'tmMemo') { findState.draft.memo = e.target.value; saveDraft(); }
    });
    // touching the photo puts a frame on it (around the fish already found, if the touch is on it); corners resize, the inside moves; only the frame is measured
    let fd = null; const c01 = (v) => Math.max(0, Math.min(1, v));
    const at = (e, w) => { const r = w.getBoundingClientRect(); return [c01((e.clientX - r.left) / r.width), c01((e.clientY - r.top) / r.height)]; };
    const geo = findBoxGeo;
    const showBox = (w, b) => { let el = document.getElementById('findBox'); if (!el) { el = document.createElement('div'); el.id = 'findBox'; el.className = 'find-box'; el.innerHTML = FIND_SIL + '<i></i><i></i><i></i><i></i><i class="rot"></i>'; w.appendChild(el); }
      el.classList.toggle('fishy', !!b.hd); el.classList.toggle('flip', b.hd < 0);
      el.classList.toggle('rot-in', rotShouldBeIn(b, w.getBoundingClientRect()));
      el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; el.style.transform = 'rotate(' + (b.a || 0) + 'rad)'; };
    // the frame in screen pixels, and a point seen from the (possibly turned) frame
    const loc2 = (G, px, py) => { const dx = px - G.cx, dy = py - G.cy, c = Math.cos(G.a), s2 = Math.sin(G.a); return [dx * c + dy * s2, -dx * s2 + dy * c]; };
    m.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#findCrop'); if (!w || e.button > 0 || fd) return; e.preventDefault();
      const [x, y] = at(e, w), r = w.getBoundingClientRect(); let b = findState.box, mode = 'move', made = false;
      let loose = false;
      if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
        if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = a.fit && a.fit.a ? { ...a.fit } : { ...bb };
        else { loose = true; const hw = 0.3, hh = Math.min(0.45, 0.6 * r.width / 3.5 / r.height / 2), cx = Math.max(hw, Math.min(1 - hw, x)), cy = Math.max(hh, Math.min(1 - hh, y)); b = { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }; } }
      else { const G = geo(b, r), [lx, ly] = loc2(G, x * r.width, y * r.height), cs = { nw: [-G.hw, -G.hh], ne: [G.hw, -G.hh], sw: [-G.hw, G.hh], se: [G.hw, G.hh] }, d = (k) => Math.hypot(lx - cs[k][0], ly - cs[k][1]), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
        const rotX = rotShouldBeIn(b, r) ? (G.hw - 15) : (G.hw + 21);
        const inside = Math.abs(lx) < G.hw && Math.abs(ly) < G.hh; mode = Math.hypot(lx - rotX, ly) < 22 ? 'rot' : d(near) < 26 || !inside ? near : 'move'; }
      fd = { w, id: e.pointerId, x, y, mode: made ? 'draw' : mode, made, loose, b0: { ...b }, b: { ...b }, moved: false }; document.getElementById('findOl')?.remove(); showBox(w, b); document.getElementById('findBox')?.classList.remove('has-ol'); try { w.setPointerCapture(e.pointerId); } catch (_) {} });
    m.addEventListener('pointermove', (e) => { if (!fd || e.pointerId !== fd.id) return; const [x, y] = at(e, fd.w), r = fd.w.getBoundingClientRect(), dx = x - fd.x, dy = y - fd.y, o = fd.b0, mw = Math.max(0.06, 24 / r.width), mh = Math.max(0.04, 14 / r.height);
      let { x0, y0, x1, y1 } = o, a = o.a || 0;
      if (fd.mode === 'draw') {   // no frame yet: a tap fits one to the fish, a drag draws one from corner to corner
        if (!fd.moved && Math.hypot(dx * r.width, dy * r.height) < 18) return;
        // a stroke from the snout to the tail tip, in any direction: a fish-shaped frame is laid along it (the head where the stroke began) and the analysis then fits it
        fd.moved = true; fd.fit = true; const px = dx * r.width, py = dy * r.height, len = Math.max(mw * r.width, Math.hypot(px, py)); let ang = Math.atan2(py, px), hd = 1;
        if (Math.cos(ang) < 0) { ang += ang > 0 ? -Math.PI : Math.PI; hd = -1; } if (Math.abs(ang) < 0.2) ang = 0;
        const cxp = (x + fd.x) / 2 * r.width, cyp = (y + fd.y) / 2 * r.height, hw = len / 2, hh = Math.max(mh * r.height / 2, len / 2.4 / 2);
        fd.b = { x0: (cxp - hw) / r.width, y0: (cyp - hh) / r.height, x1: (cxp + hw) / r.width, y1: (cyp + hh) / r.height, ...(ang ? { a: ang } : {}), hd, gd: 1 }; showBox(fd.w, fd.b); return; }   // gd: the depth is only a guess until the analysis or the visitor sets it
      if (fd.mode === 'rot') { const G = geo(o, r); a = Math.atan2(y * r.height - G.cy, x * r.width - G.cx); if (Math.abs(a) < 0.06) a = 0; }
      else if (fd.mode === 'move') { const mx0 = a ? -(o.x0 + o.x1) / 2 : -o.x0, mx1 = a ? 1 - (o.x0 + o.x1) / 2 : 1 - o.x1, my0 = a ? -(o.y0 + o.y1) / 2 : -o.y0, my1 = a ? 1 - (o.y0 + o.y1) / 2 : 1 - o.y1;
        const ax = Math.max(mx0, Math.min(mx1, dx)), ay = Math.max(my0, Math.min(my1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
      else if (a) { // a corner of a turned frame: the opposite corner stays where it is
        const G = geo(o, r), c = Math.cos(a), s2 = Math.sin(a), sx = fd.mode[1] === 'w' ? -1 : 1, sy = fd.mode[0] === 'n' ? -1 : 1, ox = G.cx + (-sx * G.hw) * c - (-sy * G.hh) * s2, oy = G.cy + (-sx * G.hw) * s2 + (-sy * G.hh) * c;
        const qx = x * r.width - ox, qy = y * r.height - oy, w2 = Math.max(mw * r.width, sx * (qx * c + qy * s2)), h2 = Math.max(mh * r.height, sy * (-qx * s2 + qy * c)), ncx = ox + (sx * w2 / 2) * c - (sy * h2 / 2) * s2, ncy = oy + (sx * w2 / 2) * s2 + (sy * h2 / 2) * c;
        x0 = (ncx - w2 / 2) / r.width; x1 = (ncx + w2 / 2) / r.width; y0 = (ncy - h2 / 2) / r.height; y1 = (ncy + h2 / 2) / r.height; }
      else { if (fd.mode[1] === 'w') x0 = Math.max(0, Math.min(o.x1 - mw, o.x0 + dx)); else x1 = Math.min(1, Math.max(o.x0 + mw, o.x1 + dx));
        if (fd.mode[0] === 'n') y0 = Math.max(0, Math.min(o.y1 - mh, o.y0 + dy)); else y1 = Math.min(1, Math.max(o.y0 + mh, o.y1 + dy)); }
      fd.b = { x0, y0, x1, y1, ...(a ? { a } : {}), ...(o.hd ? { hd: o.hd } : {}), ...(o.gd && (fd.mode === 'move' || fd.mode === 'rot') ? { gd: 1 } : {}) }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });
    const fend = (e) => { if (!fd || e.pointerId !== fd.id) return; const f = fd; fd = null;
      // a touch that neither made the frame nor moved anything changes nothing
      if (e.type === 'pointercancel' || (!f.made && !f.moved)) { renderFind(); return; }
      findState.box = f.b; findState.loose = !!(f.moved ? f.fit : f.loose); findState.an = null; window.sjTrack?.('find_box'); renderFind(); };
    m.addEventListener('toggle', (e) => {
      if (e.target.id === 'findMore') findState.more = e.target.open;
      if (e.target.classList?.contains('tm-dex-fold')) findState.dexOpen = e.target.open;
    }, true);
    m.addEventListener('pointerup', fend); m.addEventListener('pointercancel', fend);
    m.addEventListener('change', (e) => {
      if (e.target.id === 'tmDate') { findState.draft.date = e.target.value; saveDraft(); return; }
      if (e.target.id === 'tmPlace') { findState.draft.place = e.target.value; saveDraft(); return; }
      if (e.target.id === 'tmTemp') { findState.draft.temp = e.target.value; findState.draft.tempUnit = curTempUnit(); saveDraft(); return; }
      if (e.target.id === 'tmMemo') { findState.draft.memo = e.target.value; saveDraft(); return; }
      if (e.target.id === 'tmSys') { findState.draft.sys = e.target.value; saveDraft(); renderFind(); return; }
      if (e.target.id === 'tmPhoto') {
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        if (!isImageLikeFile(f)) { showToast(L('이미지 파일(JPG·PNG·WebP)을 선택해 주세요', 'Please choose an image file (JPG, PNG, WebP)', '画像ファイル（JPG・PNG・WebP）を選んでください'), 'warn'); return; }
        compressTameoPhoto(f, (dataUrl) => {
          if (!dataUrl) { showToast(L('사진을 불러오지 못했어요 (HEIC 파일은 JPG/PNG로 변환해 올려 주세요)', 'Could not load photo (convert HEIC to JPG/PNG if needed)', '写真を読み込めませんでした'), 'warn'); return; }
          findState.draft.photo = dataUrl;
          saveDraft();
          renderFind();
        });
        return;
      }
      if (e.target.dataset && e.target.dataset.tameoPrep) {
        const s = prepLoad(), k = e.target.dataset.tameoPrep;
        if (e.target.checked) s.add(k); else s.delete(k);
        prepSave(s); renderFind(); return;
      }
      if (e.target.id !== 'findFile') return;
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (!isImageLikeFile(f)) { showToast(L('이미지 파일(JPG·PNG·WebP)을 선택해 주세요', 'Please choose an image file (JPG, PNG, WebP)', '画像ファイル（JPG・PNG・WebP）を選んでください'), 'warn'); return; }
      if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null; findState.more = undefined; delete findState.q.ratio; delete findState.q.fin; delete findState.q.sig; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); });
  }

  function openFindTab(tab) {
    if (['id', 'log', 'guide', 'prep'].includes(tab)) findState.tab = tab;
    renderFind();
    document.getElementById('findModal')?.classList.add('open');
  }

  Object.assign(SJ, { findNewDay, renderFind, initFind, openFindTab, findAnalyze, findScore, findRank, findRealSim, FIND_REAL_SIG, tameoLoad, tameoSave, tameoDataOk, tameoObservedSet, buildTameoCafeText, buildTameoCardPng, applyTameoToTank, FIND_PAIRS, PROTECTED_LIST });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
