import re
from PIL import Image
R='/home/user/aquaplanner/'
SLUG='article-native.html'
def size(n): return Image.open(R+'img/real/'+n+'.jpg').size
def fig(pre,n,cap):
    w,h=size(n); c=cap.replace('"','&quot;')
    return f'<figure class="ph"><img src="{pre}img/real/{n}.jpg" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{c}"><figcaption>{cap}</figcaption></figure>'
def grid(pre,items): return '<div class="ph-grid">'+''.join(fig(pre,n,c) for n,c in items)+'</div>'
C={}
C['ko']=dict(
title='토종 민물고기 채집과 기르기: 탐어에서 어항까지',
desc='냇가에서 만난 토종 민물고기를 어항으로 데려오기 전에 확인할 법적 주의 사항, 옮기는 방법, 첫 며칠 관리, 수온·산소·합사 기준을 정리했습니다.',
author='작성: Seongmin Kim · 2026년 12월 1일',
body=lambda pre: f'''
<p>우리 집 첫 어항은 아이와 함께 냇가에서 탐어를 하며 데려온 물고기들로 시작했습니다. 뜰채 하나로 돌 밑을 뒤지면 생각보다 많은 물고기와 새우, 우렁이를 만날 수 있고, 그중 몇 마리를 집에서 기르고 싶어지는 건 자연스러운 일입니다. 다만 토종 민물고기는 가게에서 사 오는 열대어와 달리 <b>법</b>, <b>수온</b>, <b>산소</b>라는 세 가지를 먼저 생각해야 오래 기를 수 있습니다. 이 글은 채집부터 어항에 자리 잡기까지의 순서를 정리한 것입니다.</p>
{grid(pre,[('field-loaches','탐어 중 채집통에 담아 본 바닥 물고기들'),('field-goby-bowl','관찰통에 담아 살펴본 망둑어류와 우렁이')])}
<h2>데려오기 전에: 꼭 확인할 법적 주의 사항</h2>
<p>모든 물고기를 마음대로 잡아 기를 수 있는 것은 아닙니다. 데려오기 전에 아래 세 가지를 먼저 확인합니다.</p>
<ul>
<li><b>멸종위기 야생생물:</b> 미호종개, 흰수마자, 꼬치동자개, 감돌고기, 얼룩새코미꾸리, 묵납자루, 열목어처럼 멸종위기 야생생물로 지정된 종은 허가 없이 잡거나 기를 수 없습니다. 실수로 잡혔다면 그 자리에서 바로 놓아줍니다. 비슷하게 생긴 종이 많으므로, 이름을 확실히 모르면 데려오지 않는 것이 안전합니다.</li>
<li><b>포획 금지 기간과 장소:</b> 일부 종은 산란기 포획 금지 기간이나 잡을 수 있는 크기가 정해져 있고, 보호수면이나 상수원 보호구역처럼 채집 자체가 금지된 곳도 있습니다. 기준은 종과 지역에 따라 다르므로, 가는 곳의 지자체 안내를 확인합니다.</li>
<li><b>생태계교란 생물:</b> 배스와 블루길 같은 생태계교란 생물은 살아 있는 상태로 옮기거나 기를 수 없습니다. 잡혔다면 집으로 가져오지 않습니다.</li>
</ul>
<p>그리고 한 번 집에서 기른 물고기는 <b>다른 하천이나 저수지에 풀어 주지 않습니다</b>. 같은 종이라도 수계마다 유전적 특징이 다르고, 어항에서 옮은 병이 야생으로 퍼질 수 있기 때문입니다.</p>
<h2>필요한 만큼만, 작은 개체로</h2>
<p>채집통에 물고기가 가득 차면 다 데려가고 싶어지지만, 집에 있는 어항이 감당할 수 있는 수는 생각보다 적습니다. 시뮬레이터의 수용률을 기준으로 미리 마릿수를 정해 두고, 그만큼만 데려옵니다. 큰 개체보다 작은 개체가 새 환경에 적응하기 쉽고, 다 자랐을 때 크기도 미리 확인해 두는 것이 좋습니다. 피라미나 갈겨니는 15cm 안팎, 메기나 동자개는 20cm를 넘게 자랍니다. 관찰만 하고 놓아주는 것도 훌륭한 탐어입니다.</p>
<h2>옮기는 방법: 시원하게, 산소 넉넉히, 빨리</h2>
<ul>
<li><b>현장 물을 담아 옵니다.</b> 수돗물로 바로 옮기면 수온과 수질이 갑자기 바뀝니다.</li>
<li><b>물은 넉넉히, 마릿수는 적게.</b> 작은 통에 많이 넣으면 산소가 금방 떨어집니다. 휴대용 기포기가 있으면 큰 도움이 됩니다.</li>
<li><b>햇빛을 피합니다.</b> 여름 차 안이나 햇볕 아래에서는 통의 물이 금세 뜨거워집니다. 그늘에 두고, 아이스팩은 물에 직접 닿지 않게 통 밖에 대어 천천히 식힙니다.</li>
<li><b>육식어는 따로 담습니다.</b> 꺽지, 동사리, 메기처럼 입이 큰 종은 같은 통의 작은 물고기를 먹을 수 있습니다.</li>
</ul>
<h2>집에 도착한 뒤 첫 며칠</h2>
<p>물고기를 넣을 어항은 미리 <a href="{pre}article-cycle.html">물잡이</a>가 되어 있어야 합니다. 새로 꾸민 어항에 바로 넣으면 암모니아가 쌓여 며칠 안에 탈이 나기 쉽습니다. 도착하면 통을 어항 옆에 두고 <a href="{pre}article-acclimation.html">물맞댐</a>으로 30분~1시간에 걸쳐 수온과 수질을 맞춘 뒤 옮깁니다. 가능하면 별도의 작은 수조에서 1~2주 지켜보며 흰 점이나 상처가 없는지 확인하면 기존 어항을 지킬 수 있습니다.</p>
<p>첫날은 먹이를 주지 않아도 괜찮습니다. 다음 날부터 조금씩 주되, 야생에서 살던 물고기는 사료를 처음엔 먹지 않을 수 있습니다. 냉동 장구벌레나 실지렁이처럼 익숙한 먹이로 시작해 사료를 섞어 가며 천천히 바꿉니다.</p>
{fig(pre,'pale-chub','어항에 자리 잡은 토종어. 물살이 생기는 여과기 근처를 자주 오갑니다.')}
<h2>토종어 어항의 핵심 세 가지</h2>
<h3>1. 여름 수온</h3>
<p>토종어는 대부분 히터 없이도 겨울을 날 수 있지만, 여름 고수온에는 약한 편입니다. 특히 버들개, 새코미꾸리, 수수미꾸리, 퉁가리처럼 계곡 상류에 사는 종은 22°C를 넘기면 힘들어합니다. 냉각팬이나 쿨러를 준비하고, 어항을 햇빛이 드는 창가에서 떨어뜨립니다. 수온 관리는 <a href="{pre}article-temperature.html">수온 관리 글</a>에 자세히 정리해 두었습니다.</p>
<h3>2. 산소와 물살</h3>
<p>흐르는 냇물에 살던 물고기는 산소가 많은 물을 좋아합니다. 여과기 순환을 넉넉히 잡고 기포기를 더하면 좋습니다. 피라미, 갈겨니, 쉬리처럼 물살을 좋아하는 종은 여과기 배출구 앞에서 헤엄치는 모습을 자주 볼 수 있습니다.</p>
<h3>3. 뚜껑과 합사</h3>
<p>피라미와 갈겨니는 놀라면 뛰어오르고, 미꾸라지는 작은 틈으로도 빠져나가므로 뚜껑은 필수입니다. 합사는 입 크기를 먼저 봅니다. 꺽지, 동사리, 메기, 동자개는 입에 들어가는 물고기와 새우를 먹으므로 따로 기르거나 비슷한 크기끼리만 합사합니다. 납자루류는 민물조개에 알을 낳으므로 번식까지 보고 싶다면 살아 있는 조개를 함께 기릅니다.</p>
<h2>종류별 기르기 난이도</h2>
<table class="facts"><thead><tr><th>난이도</th><th>예시</th><th>포인트</th></tr></thead><tbody>
<tr><td>쉬움</td><td>송사리, 버들치, 미꾸리, 납자루류, 몰개</td><td>수온 범위가 넓고 사료에 잘 적응</td></tr>
<tr><td>보통</td><td>피라미, 갈겨니, 참종개, 왕종개, 돌마자, 참중고기</td><td>넓은 수조, 산소, 고운 모래 바닥</td></tr>
<tr><td>어려움</td><td>버들개, 새코미꾸리, 수수미꾸리, 퉁가리</td><td>여름에 22°C 이하 유지, 강한 물살</td></tr>
<tr><td>따로 기르기</td><td>꺽지, 동사리, 얼룩동사리, 메기, 동자개</td><td>육식성, 은신처 필수, 작은 물고기와 분리</td></tr>
</tbody></table>
<h2>자주 묻는 질문</h2>
<h3>잡아 온 물고기가 사료를 안 먹어요.</h3>
<p>야생 개체는 처음 며칠 동안 사료를 먹이로 알아보지 못하는 경우가 많습니다. 냉동 장구벌레나 실지렁이를 먼저 주고, 먹기 시작하면 사료를 조금씩 섞습니다. 굶는 것보다 수질 악화가 더 위험하므로 남은 먹이는 바로 건져 냅니다.</p>
<h3>여름에 물고기가 수면에서 입을 뻐끔거려요.</h3>
<p>수온이 올라 물속 산소가 부족하다는 신호일 수 있습니다. 기포기를 켜고 수온을 확인합니다. 계류성 종이 있다면 냉각팬을 바로 켭니다.</p>
<h3>다 기른 물고기를 원래 냇가에 돌려보내도 되나요?</h3>
<p>권하지 않습니다. 어항에서 지내는 동안 다른 물고기의 병원체를 옮았을 수 있고, 원래 잡은 곳이 아닌 곳에 풀면 그 수계의 생태계를 흔들 수 있습니다. 끝까지 책임지고 기를 수 있는 만큼만 데려오는 것이 가장 좋습니다.</p>
<h2>시뮬레이터에서 확인해 보기</h2>
<p>시뮬레이터의 '한국 토종어' 분류에는 49종이 들어 있습니다. 데려오고 싶은 물고기를 넣어 보면 수조 크기에 따른 수용률, 여름 수온 경고, 육식어와의 합사 문제를 미리 확인할 수 있습니다. 미꾸리류는 모래에 파고들고, 동사리는 은신처에 숨는 등 종마다 다르게 움직이는 모습도 볼 수 있습니다.</p>
''')
C['en']=dict(
title='Collecting and Keeping Korean Native Freshwater Fish: From Stream to Tank',
desc='What to check before taking native fish home from a stream: legal rules in Korea, how to transport them, the first few days, and the temperature, oxygen and tankmate basics.',
author='By Seongmin Kim · December 1, 2026',
body=lambda pre: f'''
<p>Our first aquarium at home started with fish my child and I brought back from stream outings. With just a net and a few overturned stones you find far more fish, shrimp and snails than you expect, and it is natural to want to keep a few at home. Unlike tropical fish from a shop, though, native freshwater fish only do well long term if you think about three things first: <b>the law</b>, <b>temperature</b> and <b>oxygen</b>. This guide walks through the steps from the stream to a settled tank. The legal points describe the situation in Korea.</p>
{grid(pre,[('field-loaches','Bottom-dwelling fish in a collecting tub during a stream outing'),('field-goby-bowl','A goby and snails in an observation case')])}
<h2>Before you take anything home: legal checks</h2>
<p>Not every fish may be caught and kept freely. Check these three points first.</p>
<ul>
<li><b>Endangered species:</b> species designated as endangered wildlife, such as the Miho spine loach, Korean sand gudgeon (Huinsumaja), Korean stumpy bullhead, Coreoleuciscus-like dwarf gudgeons (Gamdolgogi), spotted long-nosed loach, Black bitterling (Muknapjaru) and Manchurian trout, cannot be caught or kept without a permit. If you catch one by accident, release it on the spot. Many species look alike, so if you are not sure what it is, leave it.</li>
<li><b>Closed seasons and protected waters:</b> some species have closed seasons during spawning or minimum sizes, and some places, such as protected waters and drinking-water reservoirs, ban collecting altogether. Rules differ by species and region, so check the local authority's guidance.</li>
<li><b>Invasive species:</b> designated invasive species such as largemouth bass and bluegill may not be transported or kept alive. Do not bring them home.</li>
</ul>
<p>Once a fish has lived in your tank, <b>never release it into another stream or reservoir</b>. Populations of the same species differ between river systems, and diseases picked up in a tank can spread to the wild.</p>
<h2>Take only what you need, and small ones</h2>
<p>A full collecting tub is tempting, but a home tank can hold fewer fish than you think. Decide the number in advance using the simulator's stocking level and take only that many. Small individuals adapt more easily, and it is worth checking adult size: pale chub and dark chub reach around 15 cm, and catfish grow past 20 cm. Watching and releasing is a perfectly good outing too.</p>
<h2>Transport: cool, well-oxygenated and quick</h2>
<ul>
<li><b>Bring stream water.</b> Moving fish straight into tap water changes temperature and chemistry at once.</li>
<li><b>Plenty of water, few fish.</b> Oxygen runs out fast in a small, crowded tub. A portable air pump helps a lot.</li>
<li><b>Keep out of the sun.</b> In a summer car or direct sun the water heats up quickly. Keep it shaded and cool it slowly with an ice pack against the outside of the container, not in the water.</li>
<li><b>Keep predators separate.</b> Big-mouthed species such as Korean aucha perch, dark sleepers and catfish may eat smaller fish in the same tub.</li>
</ul>
<h2>The first few days at home</h2>
<p>The tank should already be <a href="{pre}article-cycle.html">cycled</a>. Fish added to a brand-new tank often suffer from ammonia within days. On arrival, set the container beside the tank and <a href="{pre}article-acclimation.html">acclimate</a> them over 30–60 minutes before moving them. If you can, watch them for one to two weeks in a separate small tank for white spots or wounds; this protects the fish already in your main tank.</p>
<p>It is fine not to feed on the first day. Start with small amounts the next day. Wild fish may ignore dry food at first, so begin with familiar foods such as frozen bloodworms and mix in pellets gradually.</p>
{fig(pre,'pale-chub','A native fish settled in the tank. It often swims near the filter where the water moves.')}
<h2>Three keys to a native fish tank</h2>
<h3>1. Summer temperature</h3>
<p>Most native fish can get through winter without a heater, but summer heat is hard on them. Upstream species such as the Amur minnow, long-nosed loach, banded loach and torrent catfish struggle above about 22°C. Prepare a cooling fan or chiller and keep the tank away from sunny windows. See the <a href="{pre}article-temperature.html">temperature guide</a> for details.</p>
<h3>2. Oxygen and flow</h3>
<p>Fish from flowing streams like oxygen-rich water. Give generous filter turnover and add an air pump. Current-loving species such as pale chub, dark chub and the Korean shiri often swim in front of the filter outlet.</p>
<h3>3. Lids and tankmates</h3>
<p>Chubs jump when startled and loaches slip through small gaps, so a lid is essential. For tankmates, look at mouth size first. Aucha perch, dark sleepers, catfish and yellowhead catfish eat fish and shrimp that fit in their mouths, so keep them alone or only with fish of similar size. Bitterlings lay eggs in freshwater mussels, so keep live mussels if you want to see them breed.</p>
<h2>How hard each group is</h2>
<table class="facts"><thead><tr><th>Level</th><th>Examples</th><th>Key points</th></tr></thead><tbody>
<tr><td>Easy</td><td>Medaka, Korean dace, pond loach, bitterlings, Molgae gudgeon</td><td>Wide temperature range, adapt to dry food</td></tr>
<tr><td>Moderate</td><td>Pale chub, dark chub, Korean stone loach, long-body loach, stone gudgeon, Sarcocheilichthys</td><td>Large tank, oxygen, fine sand</td></tr>
<tr><td>Hard</td><td>Amur minnow, long-nosed loach, banded loach, torrent catfish</td><td>Keep below 22°C in summer, strong flow</td></tr>
<tr><td>Keep separately</td><td>Aucha perch, dark sleepers, catfish, yellowhead catfish</td><td>Carnivorous, need caves, separate from small fish</td></tr>
</tbody></table>
<h2>FAQ</h2>
<h3>My wild-caught fish won't eat dry food.</h3>
<p>Wild fish often do not recognise pellets as food for the first few days. Offer frozen bloodworms or tubifex first and mix in dry food once they start eating. Fouled water is more dangerous than a few hungry days, so remove leftovers promptly.</p>
<h3>In summer my fish gasp at the surface.</h3>
<p>This can mean the water has warmed and oxygen is low. Turn on the air pump and check the temperature. If you keep upstream species, switch on a cooling fan right away.</p>
<h3>Can I return the fish to the stream later?</h3>
<p>It is not recommended. In the tank they may have picked up pathogens from other fish, and releasing them anywhere other than where they were caught can disturb that ecosystem. The best approach is to take home only what you can care for to the end.</p>
<h2>Try it in the simulator</h2>
<p>The simulator's Korean natives category has 49 species. Add the fish you are thinking of bringing home to check the stocking level for your tank size, summer temperature warnings and problems with predatory tankmates. You can also watch each species move in its own way: loaches dig into the sand and dark sleepers hide in caves.</p>
''')
C['ja']=dict(
title='韓国の在来淡水魚の採集と飼育：川遊びから水槽まで',
desc='川で出会った在来の淡水魚を水槽に連れて帰る前に確認したい法律上の注意点、運び方、最初の数日の管理、水温・酸素・混泳の基準をまとめました。',
author='作成：Seongmin Kim · 2026年12月1日',
body=lambda pre: f'''
<p>わが家の最初の水槽は、子どもと一緒に川で魚とりをして連れて帰った魚たちから始まりました。網ひとつで石の下を探ると、思った以上に多くの魚やエビ、タニシに出会えます。何匹か家で飼ってみたくなるのは自然なことです。ただし在来の淡水魚は、お店で買う熱帯魚と違い、<b>法律</b>・<b>水温</b>・<b>酸素</b>の3つを先に考えないと長く飼えません。この記事では、採集から水槽に落ち着くまでの手順をまとめます。法律に関する内容は韓国での状況です。</p>
{grid(pre,[('field-loaches','魚とりのときに採集容器に入れた底生魚'),('field-goby-bowl','観察ケースに入れたハゼの仲間とタニシ')])}
<h2>連れて帰る前に：必ず確認したい法律上の注意点</h2>
<p>すべての魚を自由に捕まえて飼えるわけではありません。まず次の3点を確認します。</p>
<ul>
<li><b>絶滅危惧種：</b>ミホシマドジョウ、フンスマジャ、コチトンジャゲ、カムドルゴギ、オルルクセコミクリ、ムクナプチャル、コウライマスなど、絶滅危惧野生生物に指定された種は許可なく捕まえたり飼ったりできません。誤って捕まえたら、その場ですぐに放します。似た種が多いので、名前がはっきり分からない場合は持ち帰らないのが安全です。</li>
<li><b>禁漁期間と場所：</b>一部の種には産卵期の禁漁期間や捕獲できる大きさが決められており、保護水面や水源保護区域のように採集そのものが禁止された場所もあります。基準は種や地域によって違うため、行き先の自治体の案内を確認します。</li>
<li><b>生態系撹乱生物：</b>オオクチバスやブルーギルなどの生態系撹乱生物は、生きたまま運んだり飼ったりできません。捕まえても持ち帰りません。</li>
</ul>
<p>そして一度家で飼った魚は、<b>ほかの川やため池に放さない</b>ようにします。同じ種でも水系ごとに遺伝的な特徴が異なり、水槽でうつった病気が野外に広がるおそれがあるためです。</p>
<h2>必要な分だけ、小さな個体を</h2>
<p>採集容器がいっぱいになると全部連れて帰りたくなりますが、家の水槽が受け入れられる数は思ったより少ないものです。シミュレーターの収容率を目安に、あらかじめ匹数を決めてその分だけ持ち帰ります。大きな個体より小さな個体のほうが新しい環境に慣れやすく、成長後の大きさも事前に確認しておきましょう。オイカワやカワムツの仲間は15cm前後、ナマズやギギの仲間は20cmを超えます。観察だけして放すのも立派な魚とりです。</p>
<h2>運び方：涼しく、酸素たっぷり、すばやく</h2>
<ul>
<li><b>現地の水を入れて運びます。</b>水道水にいきなり移すと水温と水質が急に変わります。</li>
<li><b>水は多めに、匹数は少なめに。</b>小さな容器にたくさん入れると酸素がすぐに足りなくなります。携帯用エアポンプがあると大いに役立ちます。</li>
<li><b>直射日光を避けます。</b>夏の車内や日なたでは容器の水がすぐに熱くなります。日陰に置き、保冷剤は水に直接触れないよう容器の外側に当てて、ゆっくり冷やします。</li>
<li><b>肉食魚は分けて入れます。</b>コウライケツギョの仲間（コッチ）、ドンコの仲間、ナマズなど口の大きい種は、同じ容器の小さな魚を食べることがあります。</li>
</ul>
<h2>家に着いてからの最初の数日</h2>
<p>魚を入れる水槽は、あらかじめ<a href="{pre}article-cycle.html">水づくり</a>が済んでいる必要があります。立ち上げたばかりの水槽にすぐ入れると、アンモニアがたまって数日で調子を崩しやすくなります。到着したら容器を水槽のそばに置き、30分〜1時間かけて<a href="{pre}article-acclimation.html">水合わせ</a>をしてから移します。できれば別の小さな水槽で1〜2週間様子を見て、白点や傷がないか確認すると、もとの水槽の魚を守れます。</p>
<p>初日は餌を与えなくても大丈夫です。翌日から少しずつ与えますが、野生で暮らしていた魚は最初は人工飼料を食べないことがあります。冷凍アカムシやイトミミズなど慣れた餌から始め、少しずつ人工飼料を混ぜて切り替えます。</p>
{fig(pre,'pale-chub','水槽に落ち着いた在来魚。水の流れがあるろ過器の近くをよく行き来します。')}
<h2>在来魚水槽の3つのポイント</h2>
<h3>1. 夏の水温</h3>
<p>在来魚の多くはヒーターなしで冬を越せますが、夏の高水温には弱い傾向があります。特にボドゥルゲ、セコミクリ、ススミクリ、トンガリのように渓流の上流にすむ種は、22°Cを超えると弱ってしまいます。冷却ファンやクーラーを用意し、水槽を日の当たる窓際から離します。詳しくは<a href="{pre}article-temperature.html">水温管理の記事</a>にまとめています。</p>
<h3>2. 酸素と水流</h3>
<p>流れのある川にすんでいた魚は、酸素の多い水を好みます。ろ過の回転数を多めにとり、エアポンプを加えるとよいでしょう。オイカワやカワムツ、シュリのように流れを好む種は、ろ過器の排水口の前で泳ぐ姿がよく見られます。</p>
<h3>3. ふたと混泳</h3>
<p>オイカワやカワムツの仲間は驚くと飛び出し、ドジョウは小さなすき間からも抜け出すので、ふたは必須です。混泳はまず口の大きさを見ます。コッチ、ドンコの仲間、ナマズ、ギギの仲間は口に入る魚やエビを食べるので、単独で飼うか同じくらいの大きさ同士でだけ混泳させます。タナゴの仲間は淡水二枚貝に卵を産むので、繁殖まで見たい場合は生きた貝も一緒に飼います。</p>
<h2>種類別の飼いやすさ</h2>
<table class="facts"><thead><tr><th>難易度</th><th>例</th><th>ポイント</th></tr></thead><tbody>
<tr><td>やさしい</td><td>メダカ、タカハヤの仲間、ドジョウ、タナゴの仲間、モロコの仲間</td><td>水温の範囲が広く、人工飼料に慣れやすい</td></tr>
<tr><td>ふつう</td><td>オイカワ、カワムツの仲間、シマドジョウの仲間、カマツカの仲間、ヒガイの仲間</td><td>広い水槽、酸素、細かい砂の底床</td></tr>
<tr><td>むずかしい</td><td>ボドゥルゲ、セコミクリ、ススミクリ、トンガリ</td><td>夏も22°C以下を保つ、強い水流</td></tr>
<tr><td>単独飼育</td><td>コッチ、ドンコの仲間、ナマズ、ギギの仲間</td><td>肉食性、隠れ家が必須、小さな魚と分ける</td></tr>
</tbody></table>
<h2>よくある質問</h2>
<h3>捕まえてきた魚が人工飼料を食べません。</h3>
<p>野生の個体は、最初の数日は人工飼料を餌と認識できないことがよくあります。冷凍アカムシやイトミミズを先に与え、食べ始めたら人工飼料を少しずつ混ぜます。空腹より水質悪化のほうが危険なので、食べ残しはすぐに取り除きます。</p>
<h3>夏に魚が水面で口をぱくぱくさせています。</h3>
<p>水温が上がって水中の酸素が足りないサインかもしれません。エアポンプをつけて水温を確認します。渓流性の種がいる場合は、すぐに冷却ファンをつけます。</p>
<h3>育てた魚をもとの川に戻してもいいですか？</h3>
<p>おすすめしません。水槽で過ごす間にほかの魚の病原体をもらっている可能性があり、捕まえた場所以外に放すとその水系の生態系を乱すおそれがあります。最後まで責任を持って飼える分だけ連れて帰るのがいちばんです。</p>
<h2>シミュレーターで確認する</h2>
<p>シミュレーターの「韓国の在来魚」には49種が入っています。連れて帰りたい魚を入れてみると、水槽の大きさに応じた収容率、夏の水温の警告、肉食魚との混泳の問題を事前に確認できます。ドジョウの仲間は砂に潜り、ドンコの仲間は隠れ家に隠れるなど、種ごとに違う動きも見られます。</p>
''')
base=open(R+'article-bottom.html',encoding='utf-8').read()
for L,pre,path in [('ko','','article-native.html'),('en','../','en/article-native.html'),('ja','../','ja/article-native.html')]:
    src=open(R+('article-bottom.html' if L=='ko' else f'{L}/article-bottom.html'),encoding='utf-8').read()
    c=C[L]
    # head: swap title/desc/og and slug
    src=src.replace('article-bottom.html',SLUG)
    m=re.search(r'<title>(.*?) \| ',src); old_title=m.group(1)
    old_desc=re.search(r'<meta name="description" content="([^"]*)"',src).group(1)
    src=src.replace(old_title,c['title']).replace(old_desc,c['desc'])
    a=src.find('<main>')+len('<main>'); b=src.find('<div class="ad-slot" hidden></div>',a)
    main_head=f"\n<h1>{c['title']}</h1>\n<p class=\"lead\">{c['desc']}</p>\n<p class=\"muted\">{c['author']}</p>\n"
    src=src[:a]+main_head+c['body'](pre)+'\n'+src[b:]
    open(R+path,'w',encoding='utf-8').write(src); print(path, len(re.sub('<[^>]+>','',c['body'](pre))))
