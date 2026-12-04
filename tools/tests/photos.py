from PIL import Image
import os
os.chdir('/home/user/aquaplanner')
SZ={f[:-4]:Image.open('img/real/'+f).size for f in os.listdir('img/real')}
def fig(lang,name,cap):
    w,h=SZ[name]; pre='' if lang=='ko' else '../'
    cap=cap.replace('"','&quot;')
    return f'<figure class="ph"><img src="{pre}img/real/{name}.jpg" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{cap}"><figcaption>{cap}</figcaption></figure>'
# article -> list of (photo, {lang: caption})
ART={
 'turtle':[('terrapin-tank',{'ko':'운영자의 테라핀 수조. 위쪽에 바스킹 램프를 달아 두었습니다.','en':"The site author's terrapin tank, with a basking lamp clamped above it.",'ja':'運営者のテラピン水槽。上にバスキングランプを取り付けています。'})],
 'layout':[('wide-high-planted',{'ko':'운영자의 어항: 유목 한 덩이를 중심에 두고 뒤쪽에 키 큰 수초를 배치한 구성','en':"One of the author's tanks: a single driftwood piece in the middle with tall plants behind it",'ja':'運営者の水槽:流木ひとつを中心に置き、後ろに背の高い水草を配置した構成'}),
           ('wide-high-rock',{'ko':'운영자의 어항: 큰 돌을 중심으로 쌓고 자갈로 바닥을 정리한 구성','en':"Another of the author's tanks: built around a large stone, with pebbles across the floor",'ja':'運営者の水槽:大きな石を中心に組み、底を小石で整えた構成'})],
 'compat':[('wide-high-community',{'ko':'운영자의 합사 어항. 여러 종을 함께 기르기 전에 수온·크기·성격을 먼저 맞춰 봅니다.','en':"The author's community tank. Temperature, size and temperament are checked before mixing species.",'ja':'運営者の混泳水槽。混泳の前に水温・サイズ・性格を確かめます。'})],
 'shrimp':[('cube-shrimp',{'ko':'운영자의 큐브 어항. 돌과 유목, 수초 사이로 숨을 곳이 많게 꾸몄습니다.','en':"The author's cube tank, laid out with stones, wood and plants so there are many places to hide.",'ja':'運営者のキューブ水槽。石と流木、水草で隠れ場所を多く作りました。'})],
 'bottom':[('field-loaches',{'ko':'아이와 탐어하며 채집통에 담아 본 바닥 물고기들. 바닥 모래와 비슷한 무늬가 보입니다.','en':'Bottom-dwelling fish in a collecting tub during a stream outing with my child. Their markings resemble the sand they live on.','ja':'子どもと川で魚とりをしたときに採集容器に入れた底生魚。底の砂に似た模様が見えます。'}),
           ('field-goby',{'ko':'탐어 중 관찰통에 담아 본 바닥 물고기. 몸을 바닥에 붙이고 지내는 모습입니다.','en':'Another bottom dweller in an observation case, resting flat on the floor.','ja':'観察ケースに入れた底生魚。体を底につけて過ごしています。'})],
 'plants-beginner':[('shelf-tanks',{'ko':'선반에 놓은 운영자의 소형 어항들. 조명 아래 기르기 쉬운 수초 위주로 심었습니다.','en':"The author's small tanks on a shelf, planted mostly with easy species under simple lights.",'ja':'棚に置いた運営者の小型水槽。育てやすい水草を中心に植えています。'})],
}
for art,figs in ART.items():
    for lang,pre in (('ko',''),('en','en/'),('ja','ja/')):
        f=f'{pre}article-{art}.html'; s=open(f,encoding='utf-8').read()
        if 'class="ph' in s: continue
        block=fig(lang,figs[0][0],figs[0][1][lang]) if len(figs)==1 else '<div class="ph-grid">'+''.join(fig(lang,x[0],x[1][lang]) for x in figs)+'</div>'
        i=s.find('<h2'); i=s.find('<h2',i+3)
        s=s[:i]+block+'\n'+s[i:]; open(f,'w',encoding='utf-8').write(s); print('ok',f)
# about story
STORY={
'ko':('만든 사람','<p>아이와 함께 냇가에서 탐어를 하며 잡아 온 물고기들 덕분에 물생활을 시작했습니다. 첫 어항은 <b>3자 광폭하이</b> 어항이었고, 열대어와 한국 토종어를 키우다 최근에는 테라핀까지 들이면서 어느새 어항이 <b>4개</b>가 되었습니다.</p>\n<p>어항을 새로 세팅할 때마다 어떤 장비를 고를지, 레이아웃을 어떻게 잡을지 고민이 점점 많아졌습니다. 그 고민을 물을 붓기 전에 화면에서 먼저 풀어 보려고 수조다를 만들기 시작했습니다. 사이트의 생물 정보와 가이드는 이렇게 직접 어항을 꾸려 오며 찾아보고 겪은 것을 바탕으로 정리하고 있습니다.</p>',
 [('field-snails','탐어 중 냇가에서 만난 우렁이'),('field-loaches','채집통에 담아 본 바닥 물고기들'),('pale-chub','어항에서 지내는 토종어'),('wide-high-community','열대어와 토종어를 함께 기른 어항'),('shelf-tanks','선반 위 소형 어항들'),('terrapin-tank','최근 들인 테라핀의 수조')],
 '사진은 모두 운영자가 직접 찍은 것입니다.'),
'en':('Made by','<p>I got into fishkeeping thanks to the fish my child and I caught while exploring local streams. My first tank was a <b>90 cm wide, extra-deep, tall</b> aquarium. I kept tropical fish and Korean native fish in it, and recently added a terrapin, and before I knew it there were <b>four tanks</b> at home.</p>\n<p>Every new setup brought more questions about which equipment to choose and how to arrange the layout. I started building Sujoda to work those questions out on screen before pouring any water. The species information and guides on this site are written from what I have looked up and experienced while keeping these tanks.</p>',
 [('field-snails','Pond snails met on a stream outing'),('field-loaches','Bottom-dwelling fish in a collecting tub'),('pale-chub','A Korean native fish in the tank'),('wide-high-community','The tank where tropical and native fish lived together'),('shelf-tanks','Small tanks on a shelf'),('terrapin-tank','The newest tank, for a terrapin')],
 'All photos were taken by the site author.'),
'ja':('制作者','<p>子どもと一緒に川で魚とりをして連れて帰った魚たちがきっかけで、アクアリウムを始めました。最初の水槽は<b>90cm幅のワイド・ハイタイプ</b>。熱帯魚と韓国の在来魚を育て、最近はテラピンも迎えて、気づけば水槽は<b>4つ</b>になっていました。</p>\n<p>水槽を立ち上げるたびに、どの機材を選ぶか、レイアウトをどう組むかで悩むことが増えました。水を入れる前に画面上でその悩みを解決しようと思い、スジョダを作り始めました。サイトの生体情報やガイドは、実際に水槽を管理しながら調べ、経験したことをもとにまとめています。</p>',
 [('field-snails','魚とりの途中で出会ったタニシ'),('field-loaches','採集容器に入れた底生魚'),('pale-chub','水槽で暮らす在来魚'),('wide-high-community','熱帯魚と在来魚を一緒に育てた水槽'),('shelf-tanks','棚の上の小型水槽'),('terrapin-tank','最近迎えたテラピンの水槽')],
 '写真はすべて運営者が撮影したものです。'),
}
for lang,pre in (('ko',''),('en','en/'),('ja','ja/')):
    f=pre+'about.html'; s=open(f,encoding='utf-8').read()
    h,body,figs,note=STORY[lang]
    if 'ph-grid' in s: continue
    i=s.find(f'<h2>{h}</h2>')+len(f'<h2>{h}</h2>'); j=s.find('<h2',i)
    old=s[i:j].strip()
    new='\n'+body+'\n<div class="ph-grid">'+''.join(fig(lang,n,c) for n,c in figs)+'</div>\n<p class="ph-note">'+note+'</p>\n'+old+'\n'
    s=s[:i]+new+s[j:]; open(f,'w',encoding='utf-8').write(s); print('ok',f)
