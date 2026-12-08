# FIND_TRAIT / FIND_KEY / sizeCm audit against NIBR descriptions

Source: `nibrdata/detail_<name>.txt` (morphology paragraph) and `dist_<name>.txt` (distribution line).
64 kr_ species checked. No usable NIBR paragraph for: 낙동납자루, 돌고기, 참붕어, 참쉬리 (page saved but empty), 밀어, 얼룩동사리 (no detail file) -> judged by knowledge only, no change proposed for them except where noted.
Only items that should change are listed. Everything not listed was found consistent (or not clearly contradicted).

## 1. Proposed trait / size changes

| id | name | field | current | proposed | support |
|---|---|---|---|---|---|
| kr_bitterling | 각시붕어 | sizeCm | 6.5 | 5 | "몸길이는 4-5cm로" (key line itself says 5cm 안팎). Side effect: no longer matches size answer "6-12cm" (needs >=5.4) |
| kr_korean_bitterling | 떡납줄갱이 | sys | '' | hgns | "서해와 남해로 흐르는 하천에 주로 분포하는" |
| kr_rosy_bitterling | 흰줄납줄개 | sys | '' | hgns | "동해로 흐르는 하천을 제외한 대부분의 담수지역" |
| kr_lanceolate_bitterling | 납자루 | pat | n | sn | "옆 후반부 가운데는 가느다란 검은 세로줄이 있다" |
| kr_lanceolate_bitterling | 납자루 | hab | p | rp | "유속이 빠르고 수심이 얕으며 바닥에 자갈이 많이 깔린 곳" |
| kr_lanceolate_bitterling | 납자루 | sys | '' | hgns | "서해안과 남해안으로 유입하는 우리나라의 전 하천" |
| kr_rhombic_bitterling | 납지리 | sys | '' | hgns | "서해와 남해로 흐르는 대부분의 하천에 서식" |
| kr_big_bitterling | 큰납지리 | sizeCm | 12 | 15 | "몸길이 약 20cm로 한국산 납자루 중 가장 큰 종" (20 is the upper end; 15 is a middle value, knowledge) |
| kr_spiny_bitterling | 가시납지리 | sys | '' | hgns | "서해와 남해로 흐르는 각 하천의 중하류" |
| kr_pale_chub | 피라미 | pat | b | bn | knowledge (young fish and many females are plain silver; text mentions no bars at all) |
| kr_opsariichthys | 끄리 | sizeCm | 18 | 25 | "몸길이는 20~40cm에 이르며" |
| kr_opsariichthys | 끄리 | sys | '' | hgns | "서해와 남해로 흐르는 큰 하천에 서식" |
| kr_dace | 버들치 | pat | dn | sdn | "몸 한가운데는 윤곽이 뚜렷하지 않고 폭이 넓은 암갈색 세로띠" |
| kr_kumgang_minnow | 금강모치 | pat | s | sn | "산란기 수컷은 몸통 중앙에 두 줄의 밝은 주황색 띠" (outside breeding / females plain) |
| kr_true_squalidus | 참몰개 | sys | '' | hgns | "서해와 남해로 흐르는 큰 하천에 분포" |
| kr_squalidus | 몰개 | pat | ds | sn | "체측의 중앙부를 연결하는 가로 줄무늬에는 흑색 반점이 없다" |
| kr_striped_gudgeon | 줄몰개 | sys | '' | hgs | "서해로 흘러드는 모든 하천과 섬진강에 분포" |
| kr_dwarf_minnow | 왜몰개 | pat | n | sn | "옆구리 중앙에 윤곽이 희미하고 넓은 암갈색 세로띠" |
| kr_sarcocheilichthys | 참중고기 | pat | d | sd | "줄무늬가 있는데, 어린 것은 뚜렷하지만 큰 개체는 검은색 반점" |
| kr_sarcocheilichthys | 참중고기 | barb | 1 | 01 | "입 구석에는 아주 작은 수염이 있다" (too small to see in the hand) |
| kr_rainbow_gudgeon | 중고기 | barb | 1 | 01 | "입에 미세한 수염이 1쌍 있다" |
| kr_sand_loach | 모래무지 | sizeCm | 13 | 15 | "몸길이는 12~25cm 정도이며" |
| kr_abbottina | 왜매치 | hab | p | rp | "물살이 빠르지 않고 바닥에 모래나 자갈이 깔린 여울에 서식" |
| kr_microphysogobio | 돌마자 | hab | r | rp | "유속이 완만한 하천의 자갈 바닥에 서식하며" |
| kr_longfin_gudgeon | 배가사리 | pat | d | ds | "몸 옆에는 불분명한 갈색 줄무늬가 있고" |
| kr_longnose_barbel | 참마자 | sys | '' | hgns | "서해안과 남해안으로 유입되는 강과 하천에 서식" |
| kr_barbel_steed | 누치 | sys | '' | hgns | "서해안과 남해안으로 흐르는 대부분의 큰 강에 서식" |
| kr_muddy_loach | 미꾸라지 | hab | w | pw | "하천의 하류 부근의 흐름이 느린 곳에 주로 서식" |
| kr_eight_barbel_loach | 쌀미꾸리 | pat | s | sd | "검은색 반점이 흩어져 있으며 수컷은 … 줄무늬가 있으나 암컷은 불분명" |
| kr_mud_minnow | 종개 | sizeCm | 10 | 15 | "몸길이는 약 20cm이다" (20 is the upper end; 15 middle value, knowledge) |
| kr_oil_shiner | 기름종개 | pat | s | ds | "9~12개의 타원형 또는 직사각형의 갈색 반점… 산란기의 수컷은 … 줄무늬" |
| kr_south_loach | 남방종개 | hab | rp | p | "하천 중하류의 유속이 느리고 바닥에 자갈이나 모래가 깔린 곳" |
| kr_longbody_loach | 왕종개 | sys | ns | nse | "동해로 유입되는 하천 가운데는 태화강 이남의 하천 수계" |
| kr_yellowhead_catfish | 동자개 | sys | '' | hgns | "서해와 남해로 흐르는 하천에 서식하고" |
| kr_korean_bullhead | 눈동자개 | sizeCm | 16 | 20 | "몸 전체의 길이는 25cm가량이다" |
| kr_ssogari | 쏘가리 | sys | '' | hgns | "우리나라 서해와 남해로 흐르는 하천에 서식한다" |

Caution on the `sys '' -> hgns` group (12 rows): in findScore a non-matching system sets `out = true`. Several of these fishes (끄리, 동자개, 쏘가리, 누치, 납자루류) have been moved by people into some east-coast streams and reservoirs. The NIBR natural range is clear, but if "out" hides a species completely, consider whether an introduced fish caught on the east coast should still be reachable.

## 2. FIND_KEY (Korean) statements that contradict the description

| id | name | current statement | problem / proposed wording | support |
|---|---|---|---|---|
| kr_squalidus | 몰개 | "옆줄을 따라 작은 검은 점이 줄지어 있음" | Text says the opposite. Proposed: "은빛 몸 가운데에 어두운 세로줄(검은 점 없음). 몸이 짧고 체고가 높으며 입수염 1쌍이 눈동자 지름보다 짧음" | "가로 줄무늬에는 흑색 반점이 없다", "수염의 길이는 동공의 직경보다 작다" |
| kr_oil_shiner | 기름종개 | "몸 옆에 긴 세로줄 무늬(점이 이어진 줄)" | Normal pattern is a row of blotches; the stripe is the breeding male. Proposed: "몸 옆에 타원형~직사각형 갈색 반점 9~12개(산란기 수컷은 넓은 세로줄). 눈 아래에 작은 가시" | "9~12개의 타원형 또는 직사각형의 갈색 반점" |
| kr_sand_loach | 모래무지 | "검은 점 6~7개" | Proposed "검은 큰 반점 8~9개" (or "6~9개") | "몸의 옆에는 8~9개 정도의 커다란 검은 반점" |
| kr_goby_rhinogobius | 갈문망둑 | "뺨에 줄무늬 대신 작은 점" | Head carries cloud-like wavy marks, not small dots. Proposed: "밀어와 비슷하나 머리 전체에 갈색 구름무늬(구불구불한 줄), 아가미뚜껑 위 뒤쪽에 검은 점. 몸 옆 가운데에 어두운 반점 5~6개" | "두부 전체에 갈색 구름무늬가 있다", "아가미 상후단에 … 흑색 반점" |
| kr_goby | 밀어 | "뺨에 붉은 갈색 줄무늬(V자)" | knowledge: the V of red-brown lines runs from the eyes forward over the snout, not on the cheek; with the 갈문망둑 fix above the two lines are otherwise confusing. Proposed: "눈 앞에서 주둥이 쪽으로 붉은 갈색 V자 줄" | knowledge (no NIBR text) |
| kr_dark_goby | 민물검정망둑 | "첫째 등지느러미가 길게 뻗음. 하류·기수역에 많음" | Only mature males have the long fin; text gives fresh water. Proposed: "전체가 검은 편, 가슴지느러미 기부에 황백색 띠. 성숙한 수컷만 첫째 등지느러미가 길게 뻗음, 민물에 삶" | "성숙한 수컷의 경우 연장되어", "담수역에 서식한다" |
| kr_longbody_loach | 왕종개 | "(15cm 이상)" | Overstated. Proposed "(10~15cm, 드물게 18cm)" | "몸길이는 10~15cm나 드물게 18cm 이상" |
| kr_kumgang_minnow | 금강모치 | "몸 옆에 주황색 세로띠 두 줄" | Add "(산란기 수컷에서 뚜렷)" | "산란기 수컷은 … 두 줄의 밝은 주황색 띠" |
| kr_lanceolate_bitterling | 납자루 | (no contradiction) | Add habitat, it separates it from the other bitterlings: "물살이 있는 얕은 자갈 바닥" | "유속이 빠르고 수심이 얕으며 … 자갈" |
| kr_sarcocheilichthys | 참중고기 | "몸 옆에 불규칙한 검은 무늬" | Add "(어린 것은 넓은 암갈색 세로줄)" | "어린 것은 뚜렷하지만 큰 개체는 검은색 반점" |

## 3. Other findings (not trait fields)

- **Scientific name error**: kr_niwaella 수수미꾸리 is listed as *Kichulchoia brevifasciata*. That name is 좀수수치 (the protected species, as the app's own loach warning text correctly says). 수수미꾸리 is *Kichulchoia multifasciata* (knowledge; NIBR file is filed under 수수미꾸리, Nakdong endemic). Should be corrected in the SPECIES row / list.
- kr_dark_chub 갈겨니: key says "눈이 크고", NIBR says "눈은 다소 작다". General literature agrees with the key (larger eye than 피라미), so NOT changed. But note NIBR gives 피라미 the same "눈의 상단에는 붉은 반점", so the red eye patch separates 갈겨니 from 참갈겨니 only, not from 피라미.
- kr_niwaella 수수미꾸리: NIBR text says "짙은 흑갈색의 작은 점이 흩어져 있다" and mentions no bars; general literature gives many vertical bars. Kept 'b'; 'bd' would be the tolerant choice.
- kr_mud_minnow 종개: NIBR says "전국의 각 하천에 분포", so sys '' stays. By knowledge 종개 (B. toni) is the east-coast form and 대륙종개 (B. nuda; a detail file exists: "한강, 낙동강, 삼척 오십천", "약 20cm", "하천 중상류의 자갈이 많은 여울") is the Han/Nakdong form; the app has no 대륙종개 entry, so the wide value is the practical one.
- kr_sword_bitterling 칼납자루: dist text lists 낙동강 too, but that text predates the 2014 split of 낙동납자루; 'gs' kept.
- kr_shiri 쉬리: dist text ("서해와 남해로 흐르는 각 하천") predates the 참쉬리 split; 'hge' kept.
- kr_torrent_catfish 퉁가리: NIBR distribution is "임진강, 한강, 안성천, 무한천, 삽교천" with no east-coast stream; the key and sys 'he' include the Gangwon east coast. Not clearly contradicted (other sources list east-coast streams), left as is, but unconfirmed by NIBR.
- kr_nakdong_bitterling 낙동납자루: key says the fin margin band is narrower than in 칼납자루. No NIBR text; the species name (latimarginata = broad margin) suggests this deserves a check against the original description.
- kr_spiny_bitterling 가시납지리: "입가에 수염 흔적이 남아 있다" - barb '0' kept (vestige), '01' would be the tolerant choice.
- Optional tolerant additions, not contradictions, not in CHANGES: 긴몰개 pat s -> sd ("등쪽에 불규칙한 작은 흑점"); 줄납자루/칼납자루/중고기 hab p -> pw ("수초가 많은 곳"); 동사리 hab rp -> p ("성어는 여울보다는 주로 소에서 서식"); 점줄종개 pat d -> ds.

## 4. Extra distinguishing facts per look-alike group (not yet in the key line)

Source is the NIBR text unless marked (knowledge).

### 납자루류
- 각시붕어: 아가미뚜껑에 암청색 점, 입수염 없음. 산란기 수컷은 아가미 뒤가 진한 분홍색
- 떡납줄갱이: 몸길이 5cm 정도, 흐름이 느리고 수초 많은 중·하류 (동해로 흐르는 하천에는 드묾)
- 흰줄납줄개: 몸길이 6~8cm, 동해로 흐르는 하천에는 없음
- 납자루: 몸 뒤쪽 절반 가운데에 가느다란 검은 세로줄, 물살 있는 얕은 자갈 바닥
- 줄납자루: 6~10cm, 큰 개체는 깊은 곳의 바닥 가까이를 헤엄
- 칼납자루: 한강에는 없고 금강 이남에 삶, 3년에 8cm 정도
- 낙동납자루: (자료 없음)
- 납지리: 가을(9~11월)에 산란해 가을에 혼인색이 나옴
- 큰납지리: 등·뒷지느러미에 불분명한 줄무늬 2~3줄, 등지느러미 가장자리가 둥글고 주둥이가 뾰족
- 가시납지리: 등·뒷지느러미의 기부와 바깥 가장자리에 폭넓은 어두운 띠, 입가에 수염 흔적

### 모래무지·몰개·중고기류
- 돌고기: 입술이 두껍고 입가에 아주 짧은 수염 1쌍 (knowledge)
- 참붕어: 산란기 수컷은 몸이 검어지고 주둥이에 돌기 (knowledge)
- 쉬리: 머리가 뾰족하고 옆줄이 곧음, 꼬리지느러미가 깊게 갈라짐
- 참쉬리: (자료 없음)
- 참몰개: 눈동자 위에 빨간 점, 지느러미는 무늬 없이 투명
- 몰개: 수염이 눈동자 지름보다 짧고 등지느러미 기부에 작은 검은 점, 몸이 짧고 높음
- 긴몰개: 머리와 등에 불규칙한 작은 검은 점, 몸이 원통형에 가까움
- 줄몰개: 몸이 굵고 등·배가 모두 둥글며 위아래 턱 길이가 거의 같음
- 왜몰개: 옆구리에 희미하고 넓은 암갈색 세로띠, 입이 크고 아래턱이 더 김
- 참중고기: 어릴 때는 넓은 암갈색 세로줄, 검은 띠는 등지느러미에만 있음
- 중고기: 10~16cm, 눈이 작고 지느러미가 모두 등황색
- 모래무지: 등·뒷지느러미가 거의 정삼각형, 아래턱이 위턱보다 짧음
- 버들매치: 굵고 짧은 수염 1쌍, 눈 앞이 오목하고 수컷 등지느러미 뒤 가장자리가 둥금
- 왜매치: 옆줄을 따라 검은 반점 7~8개, 산란기 수컷은 온몸이 검은 갈색
- 돌마자: 수염이 눈 지름보다 짧고 가슴·배에 비늘이 없음, 몸 위쪽에 작은 검은 점 8개쯤
- 배가사리: 산란기 수컷은 몸 전체가 검게 변함, 등·꼬리지느러미에 작은 점 줄무늬
- 됭경모치: 수염 길이가 눈 지름의 2/3, 갈색 반점 7~11개, 모랫바닥에 삶
- 참마자: 15~22cm, 꼬리·등지느러미에도 검은 점
- 누치: 가슴·배지느러미가 노랗고 눈이 큼, 맑고 깊은 큰 강의 바닥

### 미꾸리·종개류
- 미꾸리: 몸 옆에 작고 까만 점이 흩어짐, 논·농수로의 진흙 바닥
- 미꾸라지: 비늘이 미꾸리보다 크고 하천 하류의 느린 물에 삶
- 쌀미꾸리: 눈 아래 가시와 옆줄이 없음, 수염은 콧구멍 앞 1쌍과 윗입술 3쌍
- 종개: 수염 3쌍, 옆구리 아래쪽에 네모꼴 갈색 반점 12~17개가 한 줄
- 기름종개: 셋째 수염이 가장 길어 눈 지름의 1.5~2배, 배 쪽에는 무늬 없음
- 점줄종개: 꼬리지느러미 시작 부분에 검은 점 1개, 모래와 펄 바닥의 느린 물
- 참종개: 등 쪽은 구름 모양 얼룩, 가로무늬는 폭이 좁고 10~18개
- 남방종개: 맨 앞 1~2개 무늬가 더 진하고 꼬리지느러미 기점 위쪽에 검은 점, 왕종개보다 가늘고 김
- 왕종개: 10~15cm로 종개류 중 큼, 옆줄이 가슴지느러미 기부를 넘지 못함
- 새코미꾸리: 15~17cm, 주둥이가 길고 끝이 둥글게 아래로 향함
- 수수미꾸리: 등·뒷지느러미가 몸 가운데보다 훨씬 뒤, 겨울(11~1월)에 산란

### 피라미·갈겨니·버들치류
- 피라미: 눈 위쪽에 붉은 반점, 옆줄이 심하게 아래로 휨, 위턱이 아래턱보다 김
- 갈겨니: 검은 띠가 아가미뚜껑 뒤에서 꼬리자루 끝까지, 태안반도 이남에만 삶
- 참갈겨니: 몸 옆이 노란빛, 청갈색 긴 띠가 꼬리지느러미 기부까지 이어짐
- 끄리: 아래턱이 더 길어 입이 위를 향함, 산란기 수컷은 배가 주황색·등이 청자색
- 버들치: 몸 가운데에 넓고 흐린 암갈색 세로띠(뒤쪽이 진함), 꼬리지느러미가 얕게 갈라짐
- 버들개: 약 12cm, 옆줄이 완전하고 맑고 찬 물에서 떼 지어 헤엄
- 금강모치: 옆줄이 불완전하고 꼬리자루가 김, 비늘이 작음

### 망둑·동사리류
- 밀어: (자료 없음)
- 갈문망둑: 아가미뚜껑 위 뒤쪽에 검은 점, 등지느러미에 적갈색 줄 1~3열
- 민물검정망둑: 가슴지느러미 기부에 황백색 무늬
- 꾹저구: 꼬리지느러미 기부에 네모난 검은 점, 가로띠 6~8개, 위턱 뒤끝이 눈 뒤를 훨씬 넘음
- 동사리: 아래턱이 위턱보다 길고 옆줄이 없음, 큰 것은 소의 돌 밑에 붙어 있음
- 얼룩동사리: (자료 없음)

### 메기·동자개·퉁가리류
- 메기: 보통 30cm, 불규칙한 얼룩무늬에 몸 색 변화가 심함, 진흙 바닥
- 동자개: 꼬리지느러미가 깊게 갈라짐, 위턱 수염이 가장 길어 가슴지느러미를 넘음
- 눈동자개: 머리 뒤·등지느러미 앞·꼬리지느러미 기부가 다른 곳보다 검음, 25cm가량
- 퉁가리: 등·꼬리·가슴지느러미 가장자리는 연하고 안쪽이 어두움, 7~10cm
- 자가사리: 꼬리지느러미의 연한 테두리 폭이 눈 지름의 두 배쯤, 가슴지느러미 가시 안쪽에 작은 가시 4~6개

```
CHANGES
kr_bitterling	sizeCm	5
kr_korean_bitterling	sys	hgns
kr_rosy_bitterling	sys	hgns
kr_lanceolate_bitterling	pat	sn
kr_lanceolate_bitterling	hab	rp
kr_lanceolate_bitterling	sys	hgns
kr_rhombic_bitterling	sys	hgns
kr_big_bitterling	sizeCm	15
kr_spiny_bitterling	sys	hgns
kr_pale_chub	pat	bn
kr_opsariichthys	sizeCm	25
kr_opsariichthys	sys	hgns
kr_dace	pat	sdn
kr_kumgang_minnow	pat	sn
kr_true_squalidus	sys	hgns
kr_squalidus	pat	sn
kr_striped_gudgeon	sys	hgs
kr_dwarf_minnow	pat	sn
kr_sarcocheilichthys	pat	sd
kr_sarcocheilichthys	barb	01
kr_rainbow_gudgeon	barb	01
kr_sand_loach	sizeCm	15
kr_abbottina	hab	rp
kr_microphysogobio	hab	rp
kr_longfin_gudgeon	pat	ds
kr_longnose_barbel	sys	hgns
kr_barbel_steed	sys	hgns
kr_muddy_loach	hab	pw
kr_eight_barbel_loach	pat	sd
kr_mud_minnow	sizeCm	15
kr_oil_shiner	pat	ds
kr_south_loach	hab	p
kr_longbody_loach	sys	nse
kr_yellowhead_catfish	sys	hgns
kr_korean_bullhead	sizeCm	20
kr_ssogari	sys	hgns
```
