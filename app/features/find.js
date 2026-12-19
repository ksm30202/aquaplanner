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
    kr_true_shiri: ['쉬리와 매우 비슷하나 낙동강·섬진강 수계에 삶. 꼬리지느러미의 검은 띠가 굵고 적으며(쉬리는 가는 띠가 여러 줄), 등·뒷지느러미 띠는 더 가늘다', 'Very like the shiri, but of the Nakdong and Seomjin rivers. The black bands on the tail are few and thick (the shiri has many thin ones); the bands on the dorsal and anal fins are thinner', 'シュリによく似るが洛東江・蟾津江水系にすむ。尾びれの黒い帯は太く本数が少なく（シュリは細い帯が多い）、背・しりびれの帯はより細い', 1],
    kr_true_squalidus: ['몰개보다 눈이 크고 입수염이 더 김(눈동자 지름 정도). 옆줄 위쪽의 검은 점줄이 뚜렷', 'Larger eye and longer barbels (about the pupil width) than the shiner gudgeon. A clear row of dark dots above the lateral line', 'モルゲより目が大きく口ひげが長い（瞳の直径ほど）。側線の上の黒点列が明瞭', 1],
    kr_squalidus: ['은빛 몸 가운데에 어두운 세로줄(검은 점 없음). 몸이 짧고 높으며 입수염 1쌍이 눈동자보다 짧음', 'Silvery, with a dark stripe along the middle (no black dots). Short, fairly deep body; one pair of barbels shorter than the pupil', '銀色の体の中央に暗い縦線（黒点なし）。体は短く高め、口ひげ1対は瞳より短い', 0],
    kr_slender_gudgeon: ['몰개보다 몸이 가늘고 길며 입수염이 더 김(눈 지름 정도)', 'Slimmer and longer than the shiner gudgeon, with longer barbels (about the eye width)', 'モルゲより細長く、口ひげが長い（目の直径ほど）', 1],
    kr_striped_gudgeon: ['몸 옆 가운데에 뚜렷한 검은 세로줄 하나, 그 위아래로 가는 줄', 'One clear dark stripe along the middle of the side, with fine lines above and below', '体側中央に明瞭な黒い縦線が1本、その上下に細い線', 0],
    kr_dwarf_minnow: ['5cm 안팎으로 작고 입수염이 없음. 옆줄이 몸 앞쪽에만 있음', 'About 5 cm, no barbels. The lateral line runs only on the front of the body', '5cmほどで口ひげがない。側線は体の前半だけ', 0],
    kr_sarcocheilichthys: ['등지느러미에만 굵은 검은 띠. 몸 옆에 불규칙한 검은 얼룩(어린 것은 넓은 암갈색 세로줄), 아가미 뒤가 주황색', 'A broad black band on the dorsal fin only. Irregular black blotches on the side (a broad dark-brown stripe when young), orange behind the gill', '背びれだけに太い黒い帯。体側に不規則な黒いまだら（幼魚は太い暗褐色の縦帯）、えらの後ろが橙色', 1],
    kr_rainbow_gudgeon: ['참중고기와 비슷하나 등지느러미 띠가 흐리고 몸이 더 통통함', 'Like the Korean oily shinner but with a fainter dorsal band and a stouter body', 'チャムジュンゴギに似るが背びれの帯が薄く、体がより太い', 0],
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
    return { n, m, out, why, rd };
  }
  const FIND_WHY = { ratio: () => L('체형', 'Shape', '体形'), pat: () => L('무늬', 'Pattern', '模様'), col: () => L('몸 색', 'Colour', '体色'), barb: () => L('수염', 'Barbels', 'ひげ'), size: () => L('크기', 'Size', '大きさ'), fin: () => L('지느러미 색', 'Fin colour', 'ひれの色'), hab: () => L('잡은 곳', 'Habitat', '場所'), sys: () => L('수계', 'River', '水系') };
  // ---- photo analysis on the device: finds the fish against the background, measures how long it is for its depth and reads its pattern.
  // Works on a plain background (viewing box, palm, tray). It is an estimate: the visitor can correct or clear it.
  function findAnalyze(src, box, loose) {
    const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
    // a turned frame (fish photographed at a slant): the picture is turned back about the frame's centre, then measured as usual
    if (box && box.a) { try { const s = Math.min(1, 1200 / Math.max(W0, H0)), w = Math.max(8, Math.round(W0 * s)), h = Math.max(8, Math.round(H0 * s)), tc = document.createElement('canvas'); tc.width = w; tc.height = h;
      const t = tc.getContext('2d'), px = (box.x0 + box.x1) / 2 * w, py = (box.y0 + box.y1) / 2 * h; t.translate(px, py); t.rotate(-box.a); t.translate(-px, -py); t.drawImage(src, 0, 0, w, h);
      return { ...findAnalyze(tc, { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }, false), bb: null, fit: null }; } catch (_) { return { ok: false, box: true }; } }
    // a range marked by the visitor: only that part is looked at, with a little margin kept around it so the background right next to the fish can be sampled
    let X0 = 0, Y0 = 0, CW = W0, CH = H0;
    if (box) { const bw = (box.x1 - box.x0) * W0, bh = (box.y1 - box.y0) * H0, m = 0.08 * Math.max(bw, bh) + 0.1 * Math.min(bw, bh);
      X0 = Math.max(0, box.x0 * W0 - m); Y0 = Math.max(0, box.y0 * H0 - m); CW = Math.min(W0, box.x1 * W0 + m) - X0; CH = Math.min(H0, box.y1 * H0 + m) - Y0; if (!(CW > 4 && CH > 4)) return { ok: false, why: 'box', box: true }; }
    const sc = 150 / Math.max(CW, CH), W = Math.max(8, Math.round(CW * sc)), H = Math.max(8, Math.round(CH * sc));
    const bx = box ? { x0: (box.x0 * W0 - X0) * W / CW, x1: (box.x1 * W0 - X0) * W / CW, y0: (box.y0 * H0 - Y0) * H / CH, y1: (box.y1 * H0 - Y0) * H / CH } : null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
    let d; try { cx.drawImage(src, X0, Y0, CW, CH, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; }
    const N = W * H, dist = (i, c) => Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]);
    // the background is what the edge of the frame looks like — two colours, since a hand or the rim of a box is often in the shot
    const mg = Math.max(2, Math.round(Math.min(W, H) * 0.06)), edge = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < mg || y < mg || x >= W - mg || y >= H - mg) edge.push(y * W + x);
    let lo = edge[0], hi = edge[0]; const lum = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    edge.forEach(i => { if (lum(i) < lum(lo)) lo = i; if (lum(i) > lum(hi)) hi = i; });
    // when the outline cannot be told apart inside a marked range, the range itself is taken for the fish: its long side over its short side, pattern from the oval inside it
    const byBox = (r) => { if (!bx) return r;
      const bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0, hz = bw >= bh, L2 = hz ? bw : bh, D2 = hz ? bh : bw, ratio = L2 / D2;
      if (!(ratio >= 1.5 && ratio <= 13) || D2 < 3) return { ok: false, why: 'box', box: true };
      const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2; let us = [], vs = [], ls = [], ci = [];
      const pick = (skipBg) => { us = []; vs = []; ls = []; ci = [];
        for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
          const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
          const i = y * W + x; if (skipBg && (dist(i, C[0]) <= thr[0] * 0.6 || dist(i, C[1]) <= thr[1] * 0.6)) continue;
          us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(i));
          if (ex * ex + ey * ey < 0.3) ci.push(i); } return us.length; };
      const all = pick(false); if (pick(true) < all * 0.45) pick(false);   // keep the background colour out unless that leaves too little
      const col = findBodyCol(d, ci);
      const seg = segBox(); if (seg) return seg;
      // the oval alone cannot tell spots from a hand or a shine showing round the fish, so a spotted reading is not used here
      const pt = findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2); if (pt.pat === 'd') pt.pat = null;
      return { ok: true, ratio, ...pt, col, tone: findTone(col), box: true, byBox: true }; };
    // a fish held in a hand inside a tight frame: split the frame by colour — the fish's own colour from its centre, the hand's from the frame's rim
    const segBox = () => {
      const xa = Math.max(0, Math.floor(bx.x0)), xb = Math.min(W, Math.ceil(bx.x1)), ya = Math.max(0, Math.floor(bx.y0)), yb = Math.min(H, Math.ceil(bx.y1)), bw = xb - xa, bh = yb - ya;
      if (bw < 8 || bh < 8) return null;
      const xm = (xa + xb) / 2, ym = (ya + yb) / 2, rim = [], mid = [], px = [];
      for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const i = y * W + x, ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); px.push(i);
        if (Math.abs(ex) > 0.86 || Math.abs(ey) > 0.92) rim.push(i); else if (ex * ex + ey * ey < 0.12) mid.push(i); }
      const avg = (a) => { const c = [0, 0, 0]; a.forEach(i => { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; }); return c.map(v => v / Math.max(1, a.length)); };
      let F = avg(mid), B = avg(rim); if (Math.hypot(F[0] - B[0], F[1] - B[1], F[2] - B[2]) < 30) return null;
      const m2 = new Uint8Array(N);
      for (let it = 0; it < 5; it++) { const sf = [0, 0, 0, 0], sb = [0, 0, 0, 0];
        px.forEach(i => { const f = dist(i, F) < dist(i, B), q = f ? sf : sb; m2[i] = f ? 1 : 0; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; });
        if (sf[3]) F = sf.slice(0, 3).map(v => v / sf[3]); if (sb[3]) B = sb.slice(0, 3).map(v => v / sb[3]); }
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
      const col = findBodyCol(d, ci), fp = []; px.forEach(i => { if (lab2[i]) fp.push(i); });
      return { ok: true, ratio, ...findPattern(us, vs, ls, n, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, [B], col), box: true, bySeg: true };
    };
    let C = [lo, hi].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]), spread = [0, 0];
    for (let it = 0; it < 6; it++) {
      const sum = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
      edge.forEach(i => { const a = dist(i, C[0]), b = dist(i, C[1]), k = a <= b ? 0 : 1, q = sum[k]; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; q[4] += Math.min(a, b); });
      C = C.map((c, k) => sum[k][3] ? [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]] : c);
      spread = sum.map(q => q[3] ? q[4] / q[3] : 0);
    }
    const thr = spread.map(v => Math.max(30, v * 3)), mask = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (dist(i, C[0]) > thr[0] && dist(i, C[1]) > thr[1]) mask[i] = 1;
    if (bx) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < bx.x0 || x >= bx.x1 || y < bx.y0 || y >= bx.y1) mask[i] = 0; }
    // the largest connected patch that is not background is taken for the fish
    const lab = new Int32Array(N), stack = new Int32Array(N); let best = 0, bestN = 0, cur = 0;
    for (let i0 = 0; i0 < N; i0++) { if (!mask[i0] || lab[i0]) continue; cur++; let sp = 0, n = 0; stack[sp++] = i0; lab[i0] = cur;
      while (sp) { const i = stack[--sp]; n++; const x = i % W;
        if (x > 0 && mask[i - 1] && !lab[i - 1]) { lab[i - 1] = cur; stack[sp++] = i - 1; }
        if (x < W - 1 && mask[i + 1] && !lab[i + 1]) { lab[i + 1] = cur; stack[sp++] = i + 1; }
        if (i >= W && mask[i - W] && !lab[i - W]) { lab[i - W] = cur; stack[sp++] = i - W; }
        if (i < N - W && mask[i + W] && !lab[i + W]) { lab[i + W] = cur; stack[sp++] = i + W; } }
      if (n > bestN) { bestN = n; best = cur; } }
    if (bestN < N * 0.015 || bestN > N * 0.8) return byBox({ ok: false });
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
    if (bx) { const sg = segBox(); if (sg && Math.abs(Math.log(sg.ratio / ratio)) > Math.log(1.25)) return sg; }
    let bb = null; if (!bx) { let a0 = W, a1 = 0, b0 = H, b1 = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
      bb = { x0: Math.max(0, (a0 - 1) / W), y0: Math.max(0, (b0 - 1) / H), x1: Math.min(1, (a1 + 2) / W), y1: Math.min(1, (b1 + 2) / H) }; }
    // the frame that fits the fish found, turned along its long axis (used to place or tighten the yellow frame)
    const ta = Math.abs(th) < 0.07 ? 0 : th, fc = Math.cos(ta), fs = Math.sin(ta); let f0 = 1e9, f1 = -1e9, g0 = 1e9, g1 = -1e9;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my, u = x * fc + y * fs, v = -x * fs + y * fc; if (u < f0) f0 = u; if (u > f1) f1 = u; if (v < g0) g0 = v; if (v > g1) g1 = v; }
    const kx = CW / W, ky = CH / H, uc = (f0 + f1) / 2, vc = (g0 + g1) / 2, fx = X0 + (mx + 0.5 + uc * fc - vc * fs) * kx, fy = Y0 + (my + 0.5 + uc * fs + vc * fc) * ky, fw = ((f1 - f0) / 2 + 1.5) * kx, fh = ((g1 - g0) / 2 + 1.5) * ky;
    const fit = { x0: (fx - fw) / W0, y0: (fy - fh) / H0, x1: (fx + fw) / W0, y1: (fy + fh) / H0, ...(ta ? { a: ta } : {}) };
    // body colour: the middle of the flank (head, tail and fin edges left out)
    const ci = [], vm2 = (v0 + v1) / 2; k = 0;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); }
    const col = findBodyCol(d, ci), fp = []; for (let i = 0; i < N; i++) if (lab[i] === best) fp.push(i);
    return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, C, col), box: !!bx, bb, fit };
  }
  // body colour in three plain words. A photo gets one word, and only when the reading is clear (light and white balance differ a lot);
  // a drawing gets every word it could pass for, so an in-between species is never counted as a miss.
  // the ground colour of the flank: the lighter half of the pixels, so dark bars, stripes and dots do not darken the reading
  function findBodyCol(d, idx) {
    if (idx.length < 20) return null;
    const lu = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, med = idx.map(lu).sort((a, b) => a - b)[idx.length >> 1], c = [0, 0, 0, 0];
    idx.forEach(i => { if (lu(i) >= med) { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; c[3]++; } });
    return [Math.round(c[0] / c[3]), Math.round(c[1] / c[3]), Math.round(c[2] / c[3])];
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
  function findRatioOf(id) {
    if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
    let r = null;
    try { const sp = SPECIES.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 300, 190);
      x.save(); x.translate(150, 95); drawFishIllustration(x, sp, 250, 150, 0); x.restore(); const a = findAnalyze(c); if (a.ok) { r = a.ratio * 1.4; FIND_TONES[id] = findToneSet(a.col); }   // drawings show spread fins, which make them look about 1.4 times deeper than the body alone
      // better than the drawing: total length over body depth from the measured body depth (reference photos), with a little allowance for folded fins
      const pf = sp.shape !== 'pleco' && FISH_PROFILES[sp.shape] ? Object.assign({}, FISH_PROFILES[sp.shape], sp.prof || {}) : null;
      if (pf && pf.depth && pf.tail !== 'sword') r = (1 + (pf.tailLen || 0.2) * 0.95) / (pf.depth * 1.08); } catch (_) {}
    return (FIND_RATIO[id] = r);
  }
  const findState = { group: null, url: null, q: {}, an: null, box: null };
  function renderFind() {
    const body = document.getElementById('findBody'); if (!body) return;
    document.getElementById('findTitle').textContent = L('🎣 채집한 물고기 찾기', '🎣 Which fish did I catch?', '🎣 採集した魚をさがす');
    const g = FIND_GROUPS.find(x => x.k === findState.group);
    const nameOf = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {});
    const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
    const nAns = Object.keys(findState.q).length, an = findState.an, bxs = findState.box;
    // candidates: the chosen group, or all 61 when only questions were answered (then the best twelve); in-range first, then by fit, then the usual order
    let ranked = (g ? g.ids : FIND_GROUPS.flatMap(x => x.ids)).map((id, i) => ({ id, i, ...findScore(id, findState.q) }));
    if (nAns) ranked.sort((a, b) => (a.out - b.out) || (b.n - a.n) || (Math.round(a.rd * 20) - Math.round(b.rd * 20)) || (a.i - b.i));   // equal fits: the closer body proportion first
    if (!g) ranked = ranked.slice(0, 12);
    // with a photo the result comes straight under it; the shape and trait choices fold away, and open by themselves when the photo gave nothing
    const photo = !!findState.url, byPhoto = !!(an && an.url === findState.url && an.ok && findState.q.ratio), no = photo ? '' : '3. ';
    const moreOpen = findState.more !== undefined ? findState.more : photo ? (!!an && an.url === findState.url && !byPhoto) : !!(g || nAns);
    const pick = `
      <b>${L('1. 어떤 모양에 가까운가요?', '1. Which shape is it closest to?', '1. どの形に近いですか？')}</b>
      <div class="find-groups">${FIND_GROUPS.map(x => `<button type="button" class="find-group ${x.k === findState.group ? 'on' : ''}" data-find-group="${x.k}"><canvas width="204" height="132" data-thumb-kind="fish" data-thumb-id="${x.rep}" aria-hidden="true"></canvas><span>${x.name()}</span><small>${x.hint()}</small></button>`).join('')}</div>
      <b>${L('2. 아는 것만 골라 주세요 (선택)', '2. Pick what you know (optional)', '2. 分かるものだけ選んでください（任意）')}</b>
      <div class="find-note">${L('고른 답과 맞는 순서로 후보를 정렬해요. 모르는 항목은 비워 두세요. 한 번 더 누르면 지워져요.', 'Candidates are sorted by how well they fit your answers. Leave blank what you do not know; tap again to clear.', '選んだ答えに合う順に候補を並べます。分からない項目は空のままで。もう一度押すと消えます。')}</div>
      <div class="find-qs">${FIND_QS.map(x => `<div class="find-q"><span>${x.name()}</span><div class="find-chips">${x.opts.map(o => `<button type="button" class="find-chip ${findState.q[x.k] === o[0] ? 'on' : ''}" data-find-q="${x.k}" data-find-v="${o[0]}" aria-pressed="${findState.q[x.k] === o[0]}">${o[1]()}</button>`).join('')}</div></div>`).join('')}</div>`;
    const list = `
      ${g || nAns ? `<b id="findListHead">${g ? L(`${no}${g.name()} 후보 ${ranked.length}종`, `${no}${g.name()}: ${ranked.length} candidates`, `${no}${g.name()} の候補 ${ranked.length}種`) : L(`${no}64종 가운데 잘 맞는 ${ranked.length}종`, `${no}The ${ranked.length} best fits among all 64`, `${no}64種のうちよく合う${ranked.length}種`)}</b>
        ${g ? `<div class="find-warn">⚠️ ${g.warn()}</div>` : `<div class="find-note">${L('모양 무리를 고르면 닮은 보호종 주의도 함께 보여요.', 'Pick a shape group to also see the protected look-alikes.', '形のグループを選ぶと、似た保護種の注意も表示されます。')}</div>`}
        <div class="find-list">${ranked.map(r => { const id = r.id, k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || '';
          return `<div class="find-card ${r.out ? 'out' : ''}" data-find-id="${id}" data-find-n="${r.n}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${r.m ? `<span class="find-score ${r.n === r.m ? 'full' : ''}">${L('일치', 'Fits', '一致')} ${r.n}/${r.m}</span>` : ''} ${r.out ? `<span class="find-out">${L('이 수계에는 없는 것으로 알려짐', 'Not known from this river system', 'この水系には分布しないとされる')}</span>` : ''} ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''}
            ${r.m ? `<div class="fc-why" aria-label="${L('맞는 항목과 다른 항목', 'What fits and what does not', '合う項目と違う項目')}">${r.why.map(([wk, ok]) => `<span class="${ok ? 'ok' : 'no'}" data-why="${wk}">${ok ? '✓' : '✗'} ${FIND_WHY[wk]()}</span>`).join('')}</div>` : ''}
            <div class="fc-key">${k[li] || ''}</div><div class="fc-meta"><span>${L('다 자라면', 'Adult', '成魚')} ${sp.sizeCm || '?'}cm</span><a href="https://www.naturing.net/o/card?observation_name=${encodeURIComponent(id === 'kr_medaka' ? '송사리' : ko.replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, ''))}" target="_blank" rel="noopener noreferrer">${L('네이처링에서 실제 사진 보기 ↗', 'Real photos on Naturing ↗', 'ネイチャリングで実物写真を見る ↗')}</a><button type="button" class="find-chip" data-find-try="${id}">${L('내 수조에 넣으면? ›', 'In my tank? ›', '自分の水槽に入れると？ ›')}</button></div></div></div>`; }).join('')}</div>
        <div class="find-note">${L('보호종 여부는 환경부 멸종위기 야생생물 목록이 기준이며 바뀔 수 있어요. 확실하지 않은 물고기는 잡은 자리에서 바로 놓아주세요.', 'Protected status follows the Ministry of Environment list of endangered wildlife and can change. If you are not sure, release the fish where you caught it.', '保護種かどうかは環境部の絶滅危惧野生生物リストが基準で、変わることがあります。確信が持てない魚は採った場所ですぐ放してください。')}</div>` : ''}`;
    body.innerHTML = `
      <div class="find-note">${L('한국 토종 민물고기 64종 가운데 후보를 좁혀, 내 사진과 그림·구별 포인트를 나란히 비교해요. 자동 판별이 아니라 비교 도우미예요. 먼저 사진을 올리면 이 기기 안에서 체형·무늬·몸 색을 자동으로 읽어 후보를 정렬해요(추정이라 틀릴 수 있어요). 사진은 기기 밖으로 보내지 않아요. 찾는 물고기가 안 나오면 그때 수염·무늬·수계 같은 특징을 골라 좁혀 보세요.', 'Narrow down among 64 Korean native freshwater fishes and compare your photo with the drawings and telling points. This is a comparison aid, not automatic identification. Add a photo and its body shape, pattern and colour are read on this device to sort the candidates (an estimate that can be wrong). Your photo never leaves this device. If your fish does not come up, narrow it down then with traits such as barbels, pattern and river system.', '韓国の在来淡水魚64種から候補をしぼり、自分の写真と絵・見分けポイントを並べて比べます。自動判定ではなく比較の手助けです。写真を選ぶと、この端末の中で体形・模様・体色を自動で読み取り候補を並べます（推定なので外れることがあります）。写真はこの端末の外へ送りません。目当ての魚が出てこないときは、ひげ・模様・水系などの特徴を選んでしぼり込んでください。')}</div>
      <div class="find-photo ${findState.url ? 'has' : ''}">${findState.url ? `<div class="find-crop" id="findCrop"><img id="findImg" src="${findState.url}" alt="" draggable="false">${bxs ? `<div id="findBox" class="find-box" style="left:${(bxs.x0 * 100).toFixed(2)}%;top:${(bxs.y0 * 100).toFixed(2)}%;width:${((bxs.x1 - bxs.x0) * 100).toFixed(2)}%;height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%;transform:rotate(${(bxs.a || 0).toFixed(4)}rad)"><i></i><i></i><i></i><i></i><i class="rot"></i></div>` : ''}</div>` : ''}
        <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 사진 올려서 찾기', '📷 Find with a photo', '📷 写真でさがす')}<input id="findFile" type="file" accept="image/*" hidden></label></div>
      ${findState.url ? `<div class="find-note" id="findCropHint">✂️ ${bxs ? L('노란 틀 안만 측정해요. 틀이 물고기와 어긋나면 모서리를 끌어 맞추고, 비스듬히 찍힌 물고기는 오른쪽 둥근 손잡이를 끌어 틀을 돌리세요. 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. If it is off, drag its corners to fit; for a fish photographed at a slant, drag the round handle on the right to turn the frame. Drag inside it to move it.', '黄色い枠の中だけを測ります。ずれていたら角をドラッグして合わせ、斜めに写った魚は右の丸いつまみをドラッグして枠を回してください。枠の中をドラッグすると動かせます。') : L('사진에서 물고기를 터치하면 노란 틀이 물고기에 맞춰 생겨요(비스듬한 물고기는 틀도 기울어져요). 어긋나면 모서리와 둥근 손잡이로 고칠 수 있어요.', 'Touch the fish in the photo and a yellow frame is fitted to it (turned to match a slanted fish). If it is off, adjust it with the corners and the round handle.', '写真の魚をタッチすると、黄色い枠が魚に合わせて出ます（斜めの魚には枠も傾きます）。ずれていたら角と丸いつまみで直せます。')} ${bxs ? `<button type="button" class="find-chip" data-find-clear-box="1">${L('틀 지우기', 'Remove frame', '枠を消す')}</button>` : ''}</div>` : ''}
      ${an && an.url === findState.url ? `<div id="findAuto" class="find-auto ${an.ok ? '' : 'fail'}">${an.ok
        ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${an.byBox ? L('물고기 윤곽을 가려내지 못해 노란 틀의 가로세로 비율로 쟀어요(틀을 물고기에 맞추면 정확해져요): ', 'the outline could not be picked out, so the yellow frame itself was measured (fit the frame to the fish for a better reading): ', '輪郭を見分けられなかったため、黄色い枠の縦横比で測りました（枠を魚に合わせると正確になります）：') : an.box ? L('노란 틀 안에서: ', 'inside the yellow frame: ', '黄色い枠の中で：') : ''}${L(`몸 길이가 높이의 약 ${an.ratio.toFixed(1)}배`, `body about ${an.ratio.toFixed(1)} times as long as deep`, `体長が体高の約${an.ratio.toFixed(1)}倍`)}${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS.find(x => x.k === 'pat').opts.find(o => o[0] === an.pat)[1]()}` : ''}${an.tone ? ` · ${L('몸 색', 'colour', '体色')}: ${FIND_QS.find(x => x.k === 'col').opts.find(o => o[0] === an.tone)[1]()}` : ''}${an.fin ? ` · ${L('지느러미: 주황·빨강', 'fins: orange or red', 'ひれ：オレンジ・赤')}` : ''}. ${L('이 값으로 후보를 정렬했어요. 틀렸으면 아래 답을 직접 고치세요.', 'The candidates are sorted with these. If it is wrong, correct the answers below.', 'この値で候補を並べました。違っていたら下の答えを直してください。')} ${findState.q.ratio ? `<button type="button" class="find-chip" data-find-clear-photo="1">${L('분석 지우기', 'Clear analysis', '分析を消す')}</button>` : ''}`
        : an.box ? `🔎 ${L('노란 틀이 물고기 모양(길쭉한 모양)이 아니에요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 맞추고, 비스듬한 물고기는 둥근 손잡이로 틀을 돌려 주세요. 아래 질문은 직접 고를 수 있어요.', 'The yellow frame is not fish-shaped (longer than deep). Drag its corners so it fits the fish from snout to tail tip and from back to belly, and turn it with the round handle for a slanted fish. You can still answer the questions below.', '黄色い枠が魚の形（細長い形）ではありません。角をドラッグして、頭の先から尾の先まで、背から腹まで合わせ、斜めの魚は丸いつまみで枠を回してください。下の質問は自分で選べます。')}`
        : `🔎 ${L('사진에서 물고기를 가려내지 못했어요. 사진에서 물고기를 터치해 노란 틀로 직접 지정해 보세요.', 'The fish could not be told from the background. Try touching the fish in the photo and fitting the yellow frame to it yourself.', '写真から魚を見分けられませんでした。写真の魚をタッチして、黄色い枠で範囲を指定してみてください。')} ${L(' 관찰통·손바닥·흰 통처럼 배경이 단순한 곳에서 물고기가 가운데 오게 찍으면 잘 돼요. 아래 질문은 직접 고를 수 있어요.', 'A plain background (viewing box, palm, white tray) with the fish in the middle works best. You can still answer the questions below.', '観察ケース・手のひら・白い容器など単純な背景で、魚が中央に来るように撮るとうまくいきます。下の質問は自分で選べます。')}`}</div>` : ''}
      ${photo ? list + `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${byPhoto ? L('찾는 물고기가 없나요? 모양과 특징을 골라 비슷한 종을 찾아보세요', 'Not there? Pick a shape and traits to look for similar fishes', '見つかりませんか？形と特徴を選んで似た種をさがしましょう') : L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${L('사진이 없나요? 모양·무늬·수계를 골라 찾아보세요', 'No photo? Pick a shape, pattern and river system instead', '写真がありませんか？形・模様・水系を選んでさがしましょう')}</summary>${pick}</details>` + list}
      <div class="photo-actions"><button type="button" class="btn btn-sm" data-find-close="1">${L('닫기', 'Close', '閉じる')}</button></div>`;
    SJ.drawAllThumbnails(body);
    // a new photo: analyse it once it has loaded, fill in what the visitor has not answered, and sort again
    const im = document.getElementById('findImg');
    if (im && (!findState.an || findState.an.url !== findState.url)) {
      const url = findState.url, run = () => { if (findState.url !== url || (findState.an && findState.an.url === url)) return;
        let a = { ok: false }; try { a = findAnalyze(im, findState.box, !!findState.loose); } catch (_) {}
        if (findState.loose && a.ok && !a.byBox && a.fit) findState.box = a.fit; findState.loose = false;
        findState.an = { ...a, url };
        if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }   // what an earlier reading filled in does not outlive it
        if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; }
        delete findState.q.fin;
        if (a.ok) { if (a.fin) findState.q.fin = 'w'; findState.q.ratio = a.ratio; if (a.pat && !findState.q.pat) { findState.q.pat = a.pat; findState.autoPat = true; } if (a.tone && !findState.q.col) { findState.q.col = a.tone; findState.autoCol = true; } } else delete findState.q.ratio;
        window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0, box: findState.box ? 1 : 0 }); renderFind(); };
      if (im.complete && im.naturalWidth) run(); else im.addEventListener('load', run, { once: true });
    }
  }
  function initFind() {
    const m = document.getElementById('findModal'); if (!m) return;
    document.addEventListener('click', (e) => { if (e.target.closest('[data-find-open]')) { window.sjTrack?.('find_open'); renderFind(); m.classList.add('open'); } });
    m.addEventListener('click', (e) => {
      const gb = e.target.closest('[data-find-group]');
      if (gb) { findState.group = gb.dataset.findGroup; window.sjTrack?.('find_group', { group: findState.group }); renderFind(); const h = document.getElementById('findListHead'); if (h) h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const tb = e.target.closest('[data-find-try]');
      if (tb) { window.sjTrack?.('find_try', { id: tb.dataset.findTry }); m.classList.remove('open'); SJ.openDetailModal('fish', tb.dataset.findTry); return; }
      if (e.target.closest('[data-find-clear-box]')) { findState.box = null; findState.an = null; renderFind(); return; }
      if (e.target.closest('[data-find-clear-photo]')) { delete findState.q.ratio; delete findState.q.fin; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); return; }
      const qb = e.target.closest('[data-find-q]');
      if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (k === 'pat') findState.autoPat = false; if (k === 'col') findState.autoCol = false; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v; window.sjTrack?.('find_q', { q: k }); renderFind(); return; }
      if (e.target.closest('[data-find-close]') || e.target === m) m.classList.remove('open');
    });
    // touching the photo puts a frame on it (around the fish already found, if the touch is on it); corners resize, the inside moves; only the frame is measured
    let fd = null; const c01 = (v) => Math.max(0, Math.min(1, v));
    const at = (e, w) => { const r = w.getBoundingClientRect(); return [c01((e.clientX - r.left) / r.width), c01((e.clientY - r.top) / r.height)]; };
    const showBox = (w, b) => { let el = document.getElementById('findBox'); if (!el) { el = document.createElement('div'); el.id = 'findBox'; el.className = 'find-box'; el.innerHTML = '<i></i><i></i><i></i><i></i><i class="rot"></i>'; w.appendChild(el); }
      el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; el.style.transform = 'rotate(' + (b.a || 0) + 'rad)'; };
    // the frame in screen pixels, and a point seen from the (possibly turned) frame
    const geo = (b, r) => ({ cx: (b.x0 + b.x1) / 2 * r.width, cy: (b.y0 + b.y1) / 2 * r.height, hw: (b.x1 - b.x0) / 2 * r.width, hh: (b.y1 - b.y0) / 2 * r.height, a: b.a || 0 });
    const loc2 = (G, px, py) => { const dx = px - G.cx, dy = py - G.cy, c = Math.cos(G.a), s2 = Math.sin(G.a); return [dx * c + dy * s2, -dx * s2 + dy * c]; };
    m.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#findCrop'); if (!w || e.button > 0 || fd) return; e.preventDefault();
      const [x, y] = at(e, w), r = w.getBoundingClientRect(); let b = findState.box, mode = 'move', made = false;
      let loose = false;
      if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
        if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = a.fit && a.fit.a ? { ...a.fit } : { ...bb };
        else { loose = true; const hw = 0.3, hh = Math.min(0.45, 0.6 * r.width / 3.5 / r.height / 2), cx = Math.max(hw, Math.min(1 - hw, x)), cy = Math.max(hh, Math.min(1 - hh, y)); b = { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }; } }
      else { const G = geo(b, r), [lx, ly] = loc2(G, x * r.width, y * r.height), cs = { nw: [-G.hw, -G.hh], ne: [G.hw, -G.hh], sw: [-G.hw, G.hh], se: [G.hw, G.hh] }, d = (k) => Math.hypot(lx - cs[k][0], ly - cs[k][1]), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
        const inside = Math.abs(lx) < G.hw && Math.abs(ly) < G.hh; mode = Math.hypot(lx - (G.hw + 21), ly) < 22 ? 'rot' : d(near) < 26 || !inside ? near : 'move'; }
      fd = { w, id: e.pointerId, x, y, mode, made, loose, b0: { ...b }, b: { ...b }, moved: false }; showBox(w, b); try { w.setPointerCapture(e.pointerId); } catch (_) {} });
    m.addEventListener('pointermove', (e) => { if (!fd || e.pointerId !== fd.id) return; const [x, y] = at(e, fd.w), r = fd.w.getBoundingClientRect(), dx = x - fd.x, dy = y - fd.y, o = fd.b0, mw = Math.max(0.06, 24 / r.width), mh = Math.max(0.04, 14 / r.height);
      let { x0, y0, x1, y1 } = o, a = o.a || 0;
      if (fd.mode === 'rot') { const G = geo(o, r); a = Math.atan2(y * r.height - G.cy, x * r.width - G.cx); if (Math.abs(a) < 0.06) a = 0; }
      else if (fd.mode === 'move') { const mx0 = a ? -(o.x0 + o.x1) / 2 : -o.x0, mx1 = a ? 1 - (o.x0 + o.x1) / 2 : 1 - o.x1, my0 = a ? -(o.y0 + o.y1) / 2 : -o.y0, my1 = a ? 1 - (o.y0 + o.y1) / 2 : 1 - o.y1;
        const ax = Math.max(mx0, Math.min(mx1, dx)), ay = Math.max(my0, Math.min(my1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
      else if (a) { // a corner of a turned frame: the opposite corner stays where it is
        const G = geo(o, r), c = Math.cos(a), s2 = Math.sin(a), sx = fd.mode[1] === 'w' ? -1 : 1, sy = fd.mode[0] === 'n' ? -1 : 1, ox = G.cx + (-sx * G.hw) * c - (-sy * G.hh) * s2, oy = G.cy + (-sx * G.hw) * s2 + (-sy * G.hh) * c;
        const qx = x * r.width - ox, qy = y * r.height - oy, w2 = Math.max(mw * r.width, sx * (qx * c + qy * s2)), h2 = Math.max(mh * r.height, sy * (-qx * s2 + qy * c)), ncx = ox + (sx * w2 / 2) * c - (sy * h2 / 2) * s2, ncy = oy + (sx * w2 / 2) * s2 + (sy * h2 / 2) * c;
        x0 = (ncx - w2 / 2) / r.width; x1 = (ncx + w2 / 2) / r.width; y0 = (ncy - h2 / 2) / r.height; y1 = (ncy + h2 / 2) / r.height; }
      else { if (fd.mode[1] === 'w') x0 = Math.max(0, Math.min(o.x1 - mw, o.x0 + dx)); else x1 = Math.min(1, Math.max(o.x0 + mw, o.x1 + dx));
        if (fd.mode[0] === 'n') y0 = Math.max(0, Math.min(o.y1 - mh, o.y0 + dy)); else y1 = Math.min(1, Math.max(o.y0 + mh, o.y1 + dy)); }
      fd.b = a ? { x0, y0, x1, y1, a } : { x0, y0, x1, y1 }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });
    const fend = (e) => { if (!fd || e.pointerId !== fd.id) return; const f = fd; fd = null;
      // a touch that neither made the frame nor moved anything changes nothing
      if (e.type === 'pointercancel' || (!f.made && !f.moved)) { renderFind(); return; }
      findState.box = f.b; findState.loose = !!(f.loose && !f.moved); findState.an = null; window.sjTrack?.('find_box'); renderFind(); };
    m.addEventListener('toggle', (e) => { if (e.target.id === 'findMore') findState.more = e.target.open; }, true);
    m.addEventListener('pointerup', fend); m.addEventListener('pointercancel', fend);
    m.addEventListener('change', (e) => { if (e.target.id !== 'findFile') return; const f = e.target.files && e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
      if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null; findState.more = undefined; delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); });
  }

  Object.assign(SJ, { renderFind, initFind });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
