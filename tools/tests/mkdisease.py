# disease & remedy guide (ko / en / ja): built on the article template (article-acclimation.html of each language),
# listed in articles.html and sitemap.xml.   python3 mkdisease.py <repo>
import re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import symfig
repo = sys.argv[1]
DATE = '2026-12-06'

def tbl(head, rows):
    return '<table><thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table>'

C = {}
C['ko'] = dict(
  title='물고기 질병과 약: 증상으로 찾고 성분으로 고르기',
  desc='백점병, 지느러미 썩음병, 솜털병 등 흔한 관상어 질병의 증상과 원인, 쓰이는 약 성분, 새우·수초가 있는 어항에서의 주의점을 정리했습니다.',
  by='작성: Seongmin Kim · 2026년 12월 6일',
  cta='🐠 시뮬레이터 열기', back='← 가이드 목록',
  body=lambda: f'''
<p>물고기가 아플 때 가장 흔한 실수는 <b>원인을 확인하지 않고 약부터 넣는 것</b>입니다. 관상어 질병의 대부분은 수질 악화, 급한 수온 변화, 과밀, 새로 들인 개체에서 시작됩니다. 약은 증상을 누를 뿐이고, 원인이 그대로면 다시 걸립니다. 이 글은 증상으로 병을 좁히고, 상품명이 아니라 <b>성분</b>을 기준으로 약을 고르는 방법을 정리한 것입니다.</p>
<p class="muted">이 글은 일반적인 사육 정보이며 수의사의 진단을 대신하지 않습니다. 약의 용량과 사용 기간은 제품마다 다르므로 반드시 제품 설명서를 따르세요.</p>

<h2>약을 넣기 전에 할 일</h2>
<ol>
<li><b>수질부터 잽니다.</b> 암모니아와 아질산이 검출되면 그것이 원인일 가능성이 큽니다. 이때는 약보다 환수(하루 20~30%)가 먼저입니다.</li>
<li><b>수온과 최근 변화를 확인합니다.</b> 히터 고장, 큰 폭의 환수, 새 생물 합사, 먹이 변화가 있었는지 떠올려 봅니다.</li>
<li><b>가능하면 격리합니다.</b> 작은 치료용 통(히터와 에어만 있어도 충분)으로 옮기면 약이 적게 들고, 본 어항의 새우·수초·여과 박테리아를 지킬 수 있습니다. 다만 백점병처럼 어항 전체에 퍼지는 병은 본 어항을 통째로 치료해야 합니다.</li>
<li><b>활성탄을 뺍니다.</b> 활성탄과 일부 흡착 여과재는 약 성분을 빨아들여 효과를 없앱니다.</li>
<li><b>에어를 늘립니다.</b> 약과 높은 수온은 물속 산소를 줄입니다.</li>
<li><b>여러 약을 섞지 않습니다.</b> 성분이 겹치거나 반응해 독성이 커질 수 있습니다. 약을 바꿀 때는 환수와 활성탄으로 앞의 약을 먼저 뺍니다.</li>
</ol>

<h2>증상으로 찾기</h2>
{tbl(['보이는 증상', '의심되는 것', '먼저 할 일'], [
 ['몸과 지느러미에 소금 알갱이 같은 흰 점, 몸을 비빔', '백점병', '수온을 천천히 올리고 어항 전체 치료'],
 ['금가루를 뿌린 듯한 누런 막, 숨이 가쁨', '벨벳병(우디니움)', '조명을 끄고 어항 전체 치료'],
 ['지느러미 끝이 하얗게 녹거나 찢어짐', '지느러미 썩음병', '환수로 수질 개선, 심하면 약'],
 ['상처나 입 주변에 솜 같은 흰 덩어리', '솜털병(수생균) 또는 컬럼나리스', '격리 후 구분해서 치료'],
 ['배가 부풀고 비늘이 솔방울처럼 일어남', '복수병(솔방울병)', '즉시 격리, 예후가 나쁨'],
 ['뒤집히거나 떠오르거나 가라앉아 헤엄을 못 침', '부레 이상', '며칠 굶기고 수질 확인'],
 ['몸에 실 같은 것이 붙음, 아가미를 한쪽만 벌림, 마르는데 잘 먹음', '기생충', '종류를 확인한 뒤 구충제'],
 ['수면에서 헐떡임, 여러 마리가 한꺼번에 이상', '수질·산소 문제', '약 금지, 환수와 에어']])}

<h2>병별 정리</h2>
<h3>백점병</h3>
<p>가장 흔한 병으로, 수온이 급히 떨어지거나 새 개체를 들인 뒤에 잘 생깁니다. 기생충이 물고기 몸에 붙어 있을 때는 약이 듣지 않고, 떨어져 나와 물속을 떠다니는 시기에만 죽습니다. 그래서 <b>흰 점이 사라진 뒤에도 며칠 더 치료를 이어 가야</b> 재발하지 않습니다.</p>
<ul><li>수온을 하루 1°C씩 28~30°C까지 올리면 기생충의 한살이가 빨라져 치료 기간이 줄어듭니다. 고온에 약한 종(금붕어, 토종 냉수어, 일부 새우)은 무리하게 올리지 않습니다.</li>
<li>쓰이는 성분: 말라카이트그린, 포르말린·말라카이트그린 혼합제, 메틸렌블루, 소금욕.</li>
<li>물고기에 붙어 있지 않은 기생충은 오래 살지 못하므로, 어항 전체를 치료합니다.</li></ul>
<h3>벨벳병(우디니움)</h3>
<p>백점보다 훨씬 고운 누런 가루처럼 보이고, 손전등을 비스듬히 비추면 잘 보입니다. 진행이 빨라 발견 즉시 치료합니다. 원인체가 빛을 이용하므로 치료 중에는 조명을 끄고 어항을 어둡게 합니다. 쓰이는 성분은 구리제와 아크리플라빈, 소금욕입니다. 구리제는 새우와 달팽이에게 치명적입니다.</p>
<h3>지느러미 썩음병</h3>
<p>세균이 원인이지만 거의 항상 나쁜 수질이나 지느러미를 뜯는 합사어가 먼저 있습니다. 초기에는 환수를 자주 해 수질만 좋아져도 회복됩니다. 지느러미 뿌리까지 번지면 격리해서 치료합니다. 쓰이는 성분은 아크리플라빈, 메틸렌블루, 소금욕이며, 심한 경우의 항균제는 나라별 규정과 수의사 지시에 따릅니다.</p>
<h3>솜털병(수생균)</h3>
<p>상처나 죽은 조직에 곰팡이가 피어 솜뭉치처럼 보입니다. 건강한 피부에는 잘 생기지 않으므로 상처의 원인(다툼, 날카로운 장식, 거친 뜰채질)을 함께 없앱니다. 쓰이는 성분은 메틸렌블루, 말라카이트그린, 소금욕입니다. 알에 피는 곰팡이에도 메틸렌블루를 씁니다.</p>
<h3>컬럼나리스(입썩음병)</h3>
<p>솜털병과 비슷해 보이지만 세균성이고 진행이 빠릅니다. 입 주변이나 등에 회백색 얼룩이 생기고 안장 모양으로 번집니다. 높은 수온에서 더 빨리 번지므로 백점병과 달리 수온을 올리지 않습니다. 격리 후 소금욕과 아크리플라빈을 쓰고, 심하면 전문가와 상의합니다.</p>
<h3>복수병(솔방울병)</h3>
<p>하나의 병이라기보다 내장 기능이 망가져 몸에 물이 차는 증상입니다. 비늘이 일어난 단계에서는 회복이 어렵습니다. 다른 개체에게 옮길 수 있으므로 격리하고, 0.3% 안팎의 소금욕으로 삼투압 부담을 덜어 줍니다. 한 마리만 걸렸다면 그 개체의 문제일 수 있지만, 여러 마리라면 수질과 먹이를 점검합니다.</p>
<h3>부레 이상</h3>
<p>과식과 변비, 급한 수온 변화, 체형(둥근 금붕어, 벌룬 품종)이 흔한 원인입니다. 2~3일 굶긴 뒤 소량씩 먹이고, 수온을 종에 맞는 범위의 위쪽으로 안정시킵니다. 약으로 낫는 경우는 드뭅니다.</p>
<h3>기생충</h3>
<p>닻벌레나 물이처럼 눈에 보이는 것은 핀셋으로 떼어 내고 상처를 소독합니다. 아가미흡충·피부흡충, 내부 기생충에는 프라지콴텔 같은 구충 성분을 씁니다. 종류에 따라 약이 다르므로, 증상만으로 구충제를 넣기보다 가능한 한 확인하고 씁니다.</p>

<h2>약 성분별 정리</h2>
{tbl(['성분', '주로 쓰는 곳', '주의점'], [
 ['소금(천일염·관상어용 소금)', '초기 백점병, 지느러미 썩음, 상처, 복수병 보조', '보통 0.3~0.5%(물 1L당 3~5g). 요오드·고결방지제가 든 식탁염은 피함. 수초와 코리도라스·미꾸리류·새우는 약함. 증발해도 줄지 않으므로 환수로만 뺌'],
 ['말라카이트그린', '백점병, 솜털병', '비늘 없는 물고기와 테트라류는 약할 수 있어 설명서의 감량 지시를 따름. 새우·달팽이에 해로움. 실리콘과 장식에 물이 듦'],
 ['메틸렌블루', '솜털병, 알 곰팡이, 가벼운 백점병', '여과 박테리아를 죽이므로 격리통에서 사용. 수초에 해롭고 파랗게 물이 듦'],
 ['포르말린 혼합제', '백점병, 외부 기생충', '산소를 많이 소모하므로 에어 필수. 새우·달팽이에 치명적. 고온에서 독성이 커짐'],
 ['구리제', '벨벳병, 일부 외부 기생충', '새우·달팽이·가재에 치명적이고 어항에 오래 남음. 무척추동물을 기를 어항에는 쓰지 않음'],
 ['아크리플라빈', '지느러미 썩음, 컬럼나리스, 벨벳병', '수초에 해롭고 노랗게 물이 듦. 격리통 사용 권장'],
 ['프라지콴텔', '흡충, 조충 등 기생충', '비교적 순하지만 기생충 종류가 맞아야 효과가 있음'],
 ['수온 올리기', '백점병 치료 보조', '하루 1°C씩 천천히. 산소가 줄어드니 에어를 늘림. 컬럼나리스에는 금물']])}
<p class="muted">항생제는 나라마다 판매와 사용 규정이 다르고, 잘못 쓰면 내성균을 만듭니다. 사는 곳의 규정을 확인하고 전문가의 지시에 따라 쓰세요.</p>

<h2>새우·달팽이·수초가 있는 어항</h2>
<p>대부분의 어병 약은 물고기를 기준으로 만들어졌습니다. 구리와 포르말린은 무척추동물에게 치명적이고, 말라카이트그린도 해롭습니다. 메틸렌블루와 아크리플라빈, 소금은 수초를 상하게 합니다. 새우 어항이나 수초 어항에서는 <b>아픈 물고기를 격리통으로 옮겨 치료하는 것</b>이 원칙입니다. 본 어항을 통째로 치료해야 한다면 새우와 달팽이를 먼저 다른 통으로 옮기고, 치료가 끝난 뒤 환수와 활성탄으로 약을 충분히 뺀 다음 돌려보냅니다.</p>

<h2>치료가 끝난 뒤</h2>
<ul><li>증상이 사라진 뒤에도 설명서의 기간을 끝까지 채웁니다.</li>
<li>30% 정도의 환수를 며칠에 걸쳐 여러 번 하고, 활성탄을 넣어 남은 약을 뺍니다.</li>
<li>약 때문에 여과 박테리아가 줄었을 수 있습니다. 한동안 먹이를 줄이고 암모니아·아질산을 측정합니다.</li>
<li>왜 걸렸는지 되짚어 봅니다. 수질, 과밀, 합사, 수온 변화, 검역 없는 합류 가운데 하나인 경우가 대부분입니다.</li></ul>

<h2>자주 묻는 질문</h2>
<h3>예방 삼아 약을 미리 넣어도 되나요?</h3>
<p>권하지 않습니다. 약은 건강한 물고기와 여과 박테리아에게도 부담입니다. 예방은 새 개체를 1~2주 따로 지켜보는 것과 안정된 수질로 합니다.</p>
<h3>소금은 어느 어항에나 넣어도 되나요?</h3>
<p>아닙니다. 수초, 코리도라스, 미꾸리류, 대부분의 새우는 소금에 약합니다. 소금욕은 격리통에서 짧게 하는 것이 안전합니다.</p>
<h3>약을 넣었더니 물고기가 더 힘들어해요.</h3>
<p>곧바로 30~50%를 환수하고 활성탄을 넣어 약을 뺍니다. 용량 계산이 실제 물양(바닥재와 장식을 뺀 양)보다 많았거나, 그 종이 성분에 약한 경우일 수 있습니다.</p>

<h2>시뮬레이터에서 확인해 보기</h2>
<p>시뮬레이터에는 백점병, 지느러미 썩음병, 솜털병이 들어 있습니다. 수질이 나빠지거나 수온이 급히 바뀌면 병이 생기고, 수조 아래 <b>시뮬레이션</b> 도구의 <b>💊 치료</b>로 대처할 수 있습니다. 과밀하게 채운 어항과 여유 있게 채운 어항에서 며칠을 돌려 보면 병이 얼마나 다르게 생기는지 비교할 수 있습니다.</p>
<p>함께 읽기: <a href="article-acclimation.html">새 물고기 들이는 법</a> · <a href="article-cycle.html">물잡이와 질소 사이클</a> · <a href="article-water-change.html">환수하는 법</a></p>
''')

C['en'] = dict(
  title='Fish diseases and remedies: find it by symptom, choose by ingredient',
  desc='Symptoms and causes of common aquarium fish diseases such as white spot, fin rot and fungus, the active ingredients used against them, and what to watch for in tanks with shrimp and plants.',
  by='By Seongmin Kim · December 6, 2026',
  cta='🐠 Open the simulator', back='← All guides',
  body=lambda: f'''
<p>The commonest mistake with a sick fish is <b>adding a remedy before finding the cause</b>. Most aquarium diseases start with poor water, a sudden change of temperature, overcrowding or a newly added fish. A remedy only holds the symptoms down; leave the cause in place and the disease returns. This guide narrows the disease down by what you see, and chooses a remedy by its <b>active ingredient</b> rather than by brand.</p>
<p class="muted">This is general fishkeeping information, not a substitute for a vet's diagnosis. Doses and treatment times differ between products: always follow the label.</p>

<h2>Before adding anything</h2>
<ol>
<li><b>Test the water first.</b> If ammonia or nitrite shows up, that is probably the cause, and water changes (20–30% a day) come before any remedy.</li>
<li><b>Check the temperature and what changed lately.</b> A failed heater, a large water change, new fish, a change of food?</li>
<li><b>Isolate if you can.</b> A small hospital tub (a heater and an air stone are enough) uses less remedy and spares the shrimp, plants and filter bacteria of the main tank. Diseases that spread through the whole tank, such as white spot, need the whole tank treated.</li>
<li><b>Take out activated carbon.</b> Carbon and some other absorbing media remove the remedy from the water.</li>
<li><b>Add aeration.</b> Remedies and warm water both lower the oxygen in the water.</li>
<li><b>Do not mix remedies.</b> Ingredients can overlap or react and become more toxic. When changing remedy, clear the first with water changes and carbon.</li>
</ol>

<h2>Find it by symptom</h2>
{tbl(['What you see', 'Likely', 'First step'], [
 ['White grains like salt on body and fins, rubbing on objects', 'White spot (ich)', 'Raise the heat slowly, treat the whole tank'],
 ['A yellowish film like gold dust, fast breathing', 'Velvet (Oodinium)', 'Lights off, treat the whole tank'],
 ['Fin edges turning white, fraying or melting', 'Fin rot', 'Improve the water; a remedy if severe'],
 ['White cotton-like tufts on a wound or around the mouth', 'Fungus or columnaris', 'Isolate, tell the two apart, then treat'],
 ['Swollen belly, scales standing out like a pine cone', 'Dropsy', 'Isolate at once; the outlook is poor'],
 ['Floating, sinking or swimming upside down', 'Swim bladder trouble', 'Fast for a few days, check the water'],
 ['Threads hanging from the body, one gill held open, thin despite eating', 'Parasites', 'Identify the kind, then a wormer'],
 ['Gasping at the surface, several fish unwell at once', 'Water or oxygen problem', 'No remedy: water change and air']])}

<h2>The diseases</h2>
<h3>White spot (ich)</h3>
<p>The commonest of all, usually after a drop in temperature or a new arrival. The parasite cannot be killed while it sits on the fish, only while it drifts free in the water, which is why <b>treatment has to continue for several days after the last spot has gone</b>.</p>
<ul><li>Raising the temperature 1°C a day to 28–30°C speeds the parasite's life cycle and shortens the treatment. Do not push species that dislike heat (goldfish, cool-water natives, some shrimp).</li>
<li>Ingredients used: malachite green, formalin and malachite green mixtures, methylene blue, salt.</li>
<li>The free stage does not live long without a fish, so the whole tank is treated.</li></ul>
<h3>Velvet (Oodinium)</h3>
<p>Much finer than white spot, like yellow dust, and easiest to see with a torch held at an angle. It moves fast, so treat at once. The organism uses light, so keep the tank dark during treatment. Copper remedies, acriflavine and salt are used. Copper kills shrimp and snails.</p>
<h3>Fin rot</h3>
<p>Bacterial, but almost always preceded by poor water or a fin-nipping tank mate. Early on, frequent water changes alone bring recovery. Once it reaches the fin base, isolate and treat. Acriflavine, methylene blue and salt are used; antibacterials for severe cases follow local rules and a vet's advice.</p>
<h3>Fungus</h3>
<p>Water moulds grow on wounds and dead tissue and look like cotton wool. Healthy skin rarely gets it, so remove the cause of the wound too (fighting, sharp decor, rough netting). Methylene blue, malachite green and salt are used. Methylene blue is also used on eggs.</p>
<h3>Columnaris (mouth rot)</h3>
<p>Looks like fungus but is bacterial and fast. Greyish-white patches appear round the mouth or across the back like a saddle. It spreads faster in warm water, so unlike white spot the heat is <b>not</b> raised. Isolate, use salt and acriflavine, and ask an expert if severe.</p>
<h3>Dropsy</h3>
<p>Less a disease than a sign that the internal organs are failing and fluid is building up. Once the scales stand out recovery is unlikely. Isolate the fish, as the cause may spread, and ease the load with salt at about 0.3%. One fish may be an individual problem; several means checking water and food.</p>
<h3>Swim bladder trouble</h3>
<p>Overfeeding and constipation, sudden temperature changes and body shape (round goldfish, balloon varieties) are the usual causes. Fast for two or three days, then feed small amounts, and keep the temperature steady in the upper part of the species' range. Remedies rarely help.</p>
<h3>Parasites</h3>
<p>Visible ones such as anchor worm and fish lice are removed with tweezers and the wound disinfected. Gill and skin flukes and internal worms are treated with wormers such as praziquantel. Different parasites need different remedies, so identify them as far as you can rather than treating on symptoms alone.</p>

<h2>The ingredients</h2>
{tbl(['Ingredient', 'Mainly for', 'Watch for'], [
 ['Salt (aquarium or pure sea salt)', 'Early white spot, fin rot, wounds, support in dropsy', 'Usually 0.3–0.5% (3–5 g per litre). Avoid table salt with iodine or anti-caking agents. Plants, corydoras, loaches and shrimp tolerate it poorly. It does not evaporate: only water changes remove it'],
 ['Malachite green', 'White spot, fungus', 'Scaleless fish and tetras can be sensitive: follow the label on reduced doses. Harms shrimp and snails. Stains silicone and decor'],
 ['Methylene blue', 'Fungus, egg fungus, mild white spot', 'Kills filter bacteria, so use it in a hospital tub. Harms plants and stains blue'],
 ['Formalin mixtures', 'White spot, external parasites', 'Uses up oxygen: aeration is a must. Deadly to shrimp and snails. More toxic in warm water'],
 ['Copper', 'Velvet, some external parasites', 'Deadly to shrimp, snails and crayfish, and lingers in the tank. Not for a tank that will hold invertebrates'],
 ['Acriflavine', 'Fin rot, columnaris, velvet', 'Harms plants and stains yellow. Best in a hospital tub'],
 ['Praziquantel', 'Flukes, tapeworms and similar', 'Fairly gentle, but only works on the right kind of parasite'],
 ['Raising the temperature', 'Support in white spot', '1°C a day, no faster. Oxygen falls, so add air. Never for columnaris']])}
<p class="muted">Rules on selling and using antibiotics differ from country to country, and misuse breeds resistant bacteria. Check the rules where you live and use them only on expert advice.</p>

<h2>Tanks with shrimp, snails and plants</h2>
<p>Most fish remedies are made with fish in mind. Copper and formalin are deadly to invertebrates and malachite green harms them. Methylene blue, acriflavine and salt damage plants. In a shrimp or planted tank the rule is to <b>move the sick fish to a hospital tub</b>. If the whole tank must be treated, move the shrimp and snails out first, and return them only after water changes and carbon have cleared the remedy.</p>

<h2>After treatment</h2>
<ul><li>Finish the full course on the label even after the symptoms have gone.</li>
<li>Change about 30% of the water several times over a few days and run carbon to remove what is left.</li>
<li>The remedy may have set the filter bacteria back. Feed lightly for a while and test ammonia and nitrite.</li>
<li>Work out why it happened. It is nearly always water quality, crowding, tank mates, a temperature swing or a fish added without quarantine.</li></ul>

<h2>Common questions</h2>
<h3>Can I add a remedy as a precaution?</h3>
<p>Better not. Remedies stress healthy fish and filter bacteria too. Prevention means watching new fish apart for a week or two, and steady water.</p>
<h3>Is salt safe in any tank?</h3>
<p>No. Plants, corydoras, loaches and most shrimp tolerate it poorly. A short salt bath in a hospital tub is the safe way.</p>
<h3>The fish looks worse after I added the remedy.</h3>
<p>Change 30–50% of the water at once and run carbon. The dose may have been worked out for more water than the tank really holds (subtract the substrate and decor), or the species may be sensitive to that ingredient.</p>

<h2>Try it in the simulator</h2>
<p>The simulator includes white spot, fin rot and fungus. They appear when the water turns bad or the temperature swings, and the <b>💊 Treat</b> button among the <b>Simulate</b> tools under the tank deals with them. Run a crowded tank and a lightly stocked one for a few days and compare how often disease turns up.</p>
<p>Read next: <a href="article-acclimation.html">Adding new fish</a> · <a href="article-cycle.html">Cycling and the nitrogen cycle</a> · <a href="article-water-change.html">Water changes</a></p>
''')

C['ja'] = dict(
  title='魚の病気と薬：症状で探し、成分で選ぶ',
  desc='白点病、尾ぐされ病、水カビ病など観賞魚によくある病気の症状と原因、使われる薬の成分、エビや水草のいる水槽での注意点をまとめました。',
  by='執筆：Seongmin Kim · 2026年12月6日',
  cta='🐠 シミュレーターを開く', back='← ガイド一覧',
  body=lambda: f'''
<p>魚の調子が悪いとき、いちばん多い失敗は<b>原因を確かめずに薬を入れること</b>です。観賞魚の病気の多くは、水質の悪化、急な水温変化、過密、新しく入れた個体から始まります。薬は症状を抑えるだけで、原因が残っていれば再発します。この記事では、症状から病気をしぼり込み、商品名ではなく<b>成分</b>を基準に薬を選ぶ方法をまとめました。</p>
<p class="muted">この記事は一般的な飼育情報であり、獣医師の診断に代わるものではありません。用量や使用期間は製品ごとに異なりますので、必ず製品の説明書に従ってください。</p>

<h2>薬を入れる前に</h2>
<ol>
<li><b>まず水質を測ります。</b>アンモニアや亜硝酸が検出されたら、それが原因の可能性が高く、薬より換水（1日20〜30%）が先です。</li>
<li><b>水温と最近の変化を確かめます。</b>ヒーターの故障、大量の換水、新しい生き物、餌の変更はなかったでしょうか。</li>
<li><b>できれば隔離します。</b>小さな治療用の容器（ヒーターとエアレーションがあれば十分）に移すと薬が少なくて済み、本水槽のエビ・水草・ろ過バクテリアを守れます。ただし白点病のように水槽全体に広がる病気は、本水槽ごと治療します。</li>
<li><b>活性炭を取り出します。</b>活性炭や一部の吸着ろ材は薬の成分を吸い取ってしまいます。</li>
<li><b>エアレーションを強めます。</b>薬も高水温も水中の酸素を減らします。</li>
<li><b>薬を混ぜません。</b>成分が重なったり反応したりして毒性が強くなることがあります。薬を替えるときは、換水と活性炭で前の薬を抜いてからにします。</li>
</ol>

<h2>症状で探す</h2>
{tbl(['見える症状', '疑われるもの', '最初にすること'], [
 ['体やヒレに塩粒のような白い点、体をこすりつける', '白点病', '水温をゆっくり上げ、水槽全体を治療'],
 ['金粉をまぶしたような黄色い膜、呼吸が速い', 'コショウ病（ウーディニウム）', '照明を消し、水槽全体を治療'],
 ['ヒレの先が白く溶ける、裂ける', '尾ぐされ病', '換水で水質改善、重ければ薬'],
 ['傷や口のまわりに綿のような白いかたまり', '水カビ病またはカラムナリス', '隔離して見分けてから治療'],
 ['腹がふくらみ、うろこが松かさのように立つ', '松かさ病（腹水病）', 'すぐ隔離、予後は悪い'],
 ['ひっくり返る、浮く、沈んで泳げない', '転覆病（浮き袋の異常）', '数日絶食し、水質を確認'],
 ['体に糸のようなものが付く、片方のエラだけ開く、食べるのにやせる', '寄生虫', '種類を確かめてから駆虫薬'],
 ['水面で口をパクパク、複数が同時に不調', '水質・酸素の問題', '薬は使わず、換水とエアレーション']])}

<h2>病気ごとのまとめ</h2>
<h3>白点病</h3>
<p>もっとも多い病気で、水温が急に下がったときや新しい個体を入れたあとに出やすくなります。寄生虫は魚の体に付いている間は薬が効かず、離れて水中を漂っている時期にだけ駆除できます。そのため<b>白い点が消えてからも数日は治療を続ける</b>必要があります。</p>
<ul><li>水温を1日1°Cずつ28〜30°Cまで上げると寄生虫の生活環が早まり、治療期間が短くなります。高温に弱い種類（金魚、冷水性の在来魚、一部のエビ）では無理に上げません。</li>
<li>使われる成分：マラカイトグリーン、ホルマリン・マラカイトグリーン合剤、メチレンブルー、塩水浴。</li>
<li>魚に付いていない寄生虫は長く生きられないので、水槽全体を治療します。</li></ul>
<h3>コショウ病（ウーディニウム）</h3>
<p>白点よりずっと細かい黄色い粉のように見え、懐中電灯を斜めから当てると分かりやすくなります。進行が速いので、見つけたらすぐ治療します。原因生物は光を利用するため、治療中は照明を消して水槽を暗くします。銅剤、アクリフラビン、塩水浴が使われます。銅剤はエビや貝には致命的です。</p>
<h3>尾ぐされ病</h3>
<p>細菌が原因ですが、ほとんどの場合その前に水質の悪化やヒレをかじる混泳魚があります。初期ならこまめな換水だけで回復します。ヒレの付け根まで進んだら隔離して治療します。アクリフラビン、メチレンブルー、塩水浴が使われ、重症時の抗菌剤は各国の規定と獣医師の指示に従います。</p>
<h3>水カビ病</h3>
<p>傷や死んだ組織に水カビが生え、綿のかたまりのように見えます。健康な皮膚にはあまり付かないので、傷の原因（けんか、とがった飾り、乱暴な網の扱い）も取り除きます。メチレンブルー、マラカイトグリーン、塩水浴が使われます。卵のカビにもメチレンブルーを使います。</p>
<h3>カラムナリス（口ぐされ病）</h3>
<p>水カビ病に似ていますが細菌性で進行が速い病気です。口のまわりや背中に灰白色の斑点ができ、鞍のような形に広がります。高水温でより速く広がるため、白点病と違って水温は<b>上げません</b>。隔離して塩水浴とアクリフラビンを使い、重い場合は専門家に相談します。</p>
<h3>松かさ病（腹水病）</h3>
<p>ひとつの病気というより、内臓の働きが落ちて体に水がたまる症状です。うろこが立った段階では回復が難しくなります。ほかの個体にうつる場合があるので隔離し、0.3%前後の塩水浴で浸透圧の負担を軽くします。1匹だけなら個体の問題かもしれませんが、複数なら水質と餌を見直します。</p>
<h3>転覆病（浮き袋の異常）</h3>
<p>食べ過ぎと便秘、急な水温変化、体型（丸い金魚、バルーン品種）がよくある原因です。2〜3日絶食してから少量ずつ与え、水温をその種類の適温の高めで安定させます。薬で治ることはあまりありません。</p>
<h3>寄生虫</h3>
<p>イカリムシやウオジラミのように目に見えるものはピンセットで取り除き、傷を消毒します。エラや体表の吸虫、内部寄生虫にはプラジカンテルなどの駆虫成分を使います。種類によって薬が違うので、症状だけで駆虫薬を入れず、できるだけ確かめてから使います。</p>

<h2>薬の成分ごとのまとめ</h2>
{tbl(['成分', '主な用途', '注意点'], [
 ['塩（観賞魚用の塩・天然塩）', '初期の白点病、尾ぐされ、傷、松かさ病の補助', 'ふつう0.3〜0.5%（水1Lあたり3〜5g）。ヨウ素や固結防止剤入りの食卓塩は避ける。水草、コリドラス、ドジョウ類、エビは弱い。蒸発しても減らないので換水でしか抜けない'],
 ['マラカイトグリーン', '白点病、水カビ病', 'うろこのない魚やテトラ類は弱いことがあり、説明書の減量指示に従う。エビ・貝に有害。シリコンや飾りに色が付く'],
 ['メチレンブルー', '水カビ病、卵のカビ、軽い白点病', 'ろ過バクテリアを殺すので隔離容器で使う。水草に有害で青く染まる'],
 ['ホルマリン合剤', '白点病、外部寄生虫', '酸素を多く消費するのでエアレーション必須。エビ・貝に致命的。高水温で毒性が強まる'],
 ['銅剤', 'コショウ病、一部の外部寄生虫', 'エビ・貝・ザリガニに致命的で水槽に長く残る。無脊椎動物を飼う水槽では使わない'],
 ['アクリフラビン', '尾ぐされ、カラムナリス、コショウ病', '水草に有害で黄色く染まる。隔離容器での使用がおすすめ'],
 ['プラジカンテル', '吸虫、条虫などの寄生虫', '比較的おだやかだが、寄生虫の種類が合わないと効かない'],
 ['水温を上げる', '白点病治療の補助', '1日1°Cずつゆっくり。酸素が減るのでエアレーションを強める。カラムナリスには禁物']])}
<p class="muted">抗生物質は国によって販売や使用の規定が異なり、誤った使い方は耐性菌を生みます。お住まいの地域の規定を確かめ、専門家の指示に従って使ってください。</p>

<h2>エビ・貝・水草のいる水槽</h2>
<p>魚病薬のほとんどは魚を基準に作られています。銅とホルマリンは無脊椎動物に致命的で、マラカイトグリーンも有害です。メチレンブルー、アクリフラビン、塩は水草を傷めます。エビ水槽や水草水槽では<b>病気の魚を隔離容器に移して治療する</b>のが原則です。本水槽ごと治療しなければならないときは、先にエビと貝を別の容器に移し、治療後に換水と活性炭で薬を十分に抜いてから戻します。</p>

<h2>治療が終わったら</h2>
<ul><li>症状が消えても、説明書の期間を最後まで続けます。</li>
<li>30%ほどの換水を数日かけて何度か行い、活性炭で残った薬を抜きます。</li>
<li>薬でろ過バクテリアが減っているかもしれません。しばらく餌を控えめにし、アンモニアと亜硝酸を測ります。</li>
<li>なぜかかったのかを振り返ります。水質、過密、混泳、水温変化、検疫なしの導入のどれかであることがほとんどです。</li></ul>

<h2>よくある質問</h2>
<h3>予防のために薬を入れておいてもよいですか？</h3>
<p>おすすめしません。薬は健康な魚やろ過バクテリアにも負担になります。予防は、新しい個体を1〜2週間別に観察することと、安定した水質で行います。</p>
<h3>塩はどの水槽にも入れてよいですか？</h3>
<p>いいえ。水草、コリドラス、ドジョウ類、ほとんどのエビは塩に弱い生き物です。塩水浴は隔離容器で短期間行うのが安全です。</p>
<h3>薬を入れたら魚がかえって苦しそうです。</h3>
<p>すぐに30〜50%を換水し、活性炭を入れて薬を抜きます。用量の計算が実際の水量（底床や飾りを除いた量）より多かったか、その種類が成分に弱い可能性があります。</p>

<h2>シミュレーターで確かめる</h2>
<p>シミュレーターには白点病、尾ぐされ病、水カビ病が入っています。水質が悪くなったり水温が急に変わったりすると発病し、水槽の下の<b>シミュ</b>ツールにある<b>💊 治療</b>で対処できます。過密な水槽と余裕のある水槽を数日進めて、病気の出方を比べてみてください。</p>
<p>あわせて読む：<a href="article-acclimation.html">新しい魚の迎え方</a> · <a href="article-cycle.html">水づくりと窒素サイクル</a> · <a href="article-water-change.html">換水の方法</a></p>
''')

for lang in ['ko', 'en', 'ja']:
    d = '' if lang == 'ko' else lang + '/'
    t = open(os.path.join(repo, d, 'article-acclimation.html'), encoding='utf-8').read()
    c = C[lang]
    ot = re.search(r'<title>(.*?) \| ', t).group(1); od = re.search(r'<meta name="description" content="(.*?)"', t).group(1)
    t = t.replace(ot, c['title']).replace(od, c['desc']).replace('article-acclimation', 'article-disease')
    a, b = t.index('<main>'), t.index('</main>')
    old_main = t[a:b]
    ad = '<div class="ad-slot" hidden></div>'
    body = c['body']()
    # a drawing of the symptom under each of the eight diseases (the first eight sub-headings), after its first paragraph
    parts = body.split('<h3>')
    for k in range(1, 9):
        j = parts[k].index('</p>') + 4
        parts[k] = parts[k][:j] + '\n' + symfig.figure(k - 1, lang) + parts[k][j:]
    body = '<h3>'.join(parts)
    first = body.index('<h3>')
    body = body[:first] + f'<p class="muted">{symfig.NOTE[lang]}</p>\n' + body[first:]
    main = f'<main>\n<h1>{c["title"]}</h1>\n<p class="lead">{c["desc"]}</p>\n<p class="muted">{c["by"]}</p>\n' + body.replace('article-disease', 'article-acclimation') + f'\n{ad}\n<a class="cta" href="index.html">{c["cta"]}</a>\n<p><a href="articles.html">{c["back"]}</a></p>\n'
    # (the "read next" link must point at the acclimation article itself, which the blanket rename above would have turned into this page)
    t = t[:a] + main + t[b:]
    if '.sym{' not in t: t = t.replace('</style>', '.sym{margin:10px 0 14px;max-width:400px}.sym svg{display:block;width:100%;height:auto;border-radius:10px}.sym figcaption{font-size:.86rem;color:var(--muted);margin-top:4px;line-height:1.5}\n</style>', 1)
    t = re.sub(r'(<meta property="article:published_time" content=")[^"]*', r'\g<1>' + DATE, t)
    open(os.path.join(repo, d, 'article-disease.html'), 'w', encoding='utf-8').write(t)
    # list card, after the acclimation card
    lp = os.path.join(repo, d, 'articles.html'); L = open(lp, encoding='utf-8').read()
    if 'article-disease.html' not in L:
        m = re.search(r'<article class="card"><h3><a href="article-acclimation\.html">.*?</article>', L, re.S)
        card = f'<article class="card"><h3><a href="article-disease.html">{c["title"]}</a></h3><p class="muted" style="margin:4px 0 0">{c["desc"]}</p></article>'
        L = L[:m.end()] + card + L[m.end():]; open(lp, 'w', encoding='utf-8').write(L)
sp = os.path.join(repo, 'sitemap.xml'); s = open(sp, encoding='utf-8').read()
if 'article-disease' not in s:
    rows = [l for l in s.split('\n') if 'article-acclimation' in l and '<url>' in l]
    new = [re.sub(r'<lastmod>.*?</lastmod>', f'<lastmod>{DATE}</lastmod>', l.replace('article-acclimation', 'article-disease')) for l in rows]
    s = s.replace(rows[-1], rows[-1] + '\n' + '\n'.join(new)); open(sp, 'w', encoding='utf-8').write(s)
print('ok')
