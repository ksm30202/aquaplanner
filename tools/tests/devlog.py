import re
src=open('article-turtle.html',encoding='utf-8').read()
title='아쿠아플래너 개발 마일스톤'
desc='어항 시뮬레이터 아쿠아플래너가 r8부터 r29까지 어떻게 만들어졌는지, 단계별 주요 변경과 앞으로의 고도화 방향을 정리했습니다.'
head=src[:src.find('<body')]
head=re.sub(r'<title>.*?</title>',f'<title>{title} | 아쿠아플래너</title>',head)
head=re.sub(r'(name="description" content=")[^"]*',r'\g<1>'+desc,head)
head=re.sub(r'(property="og:title" content=")[^"]*',r'\g<1>'+title,head)
head=re.sub(r'(property="og:description" content=")[^"]*',r'\g<1>'+desc,head)
head=head.replace('article-turtle.html','devlog.html')
head=re.sub(r'\s*<link rel="alternate" hreflang="(en|ja)"[^>]*>','',head)
head=head.replace('</style>','.ms{font-size:.85rem;color:var(--muted);font-weight:400}td:first-child{white-space:nowrap;font-weight:700;color:#7dd3fc}.road li{margin:4px 0}\n</style>',1)

def tbl(rows):
    return '<table><thead><tr><th>버전</th><th>주요 변경</th></tr></thead><tbody>'+''.join(f'<tr><td>{v}</td><td>{c}</td></tr>' for v,c in rows)+'</tbody></table>'

body=f'''<body>
<header class="site"><div class="in"><a class="brand" href="index.html">🐠 아쿠아플래너</a><nav><a href="index.html">시뮬레이터</a><a href="guide.html">생물·수초 도감</a><a href="articles.html" class="on">어항 가이드</a><a href="about.html">소개·문의</a><a href="privacy.html">개인정보처리방침</a></nav></div></header>
<main>
<h1>{title}</h1>
<p class="lead">{desc}</p>
<p class="muted">작성: Seongmin Kim · 2026년 12월 1일</p>
<nav class="toc"><a href="#overview">개요</a><a href="#m5">서비스 공개</a><a href="#m4">거북이항</a><a href="#m3">생물 확장</a><a href="#m2">화면 정리</a><a href="#m1">초보자 안내</a><a href="#next">고도화 방향</a></nav>

<h2 id="overview">개요</h2>
<p>아쿠아플래너는 현재 <b>v2026.11.30-r29</b>이며, <a href="https://aquaplanner.kr">aquaplanner.kr</a>에서 누구나 무료로 쓸 수 있습니다. 어항 레이아웃과 물고기·새우·거북이 생태를 미리 계산해 보는 웹앱에 한국어·영어·일본어 가이드를 함께 제공합니다.</p>
<table><tbody>
<tr><th>서비스명</th><td style="white-space:normal;font-weight:400;color:inherit">아쿠아플래너 / AquaPlanner / アクアプランナー</td></tr>
<tr><th>주소</th><td style="white-space:normal;font-weight:400;color:inherit">https://aquaplanner.kr</td></tr>
<tr><th>앱 버전</th><td style="white-space:normal;font-weight:400;color:inherit">v2026.11.30-r29</td></tr>
<tr><th>지원 언어</th><td style="white-space:normal;font-weight:400;color:inherit">한국어, 영어, 일본어</td></tr>
<tr><th>콘텐츠</th><td style="white-space:normal;font-weight:400;color:inherit">언어별 가이드 글 14편, 생물·수초·구조물 도감</td></tr>
</tbody></table>
<p>앱은 생물 궁합(수온·pH·식성·생활층), 수질 사이클과 이끼 성장, 여과·히터·조명 장비와 전기세를 한 화면에서 계산합니다. 사진을 올리면 레이아웃을 자동으로 잡아 주고, 경험 수준별 추천 세팅을 바로 적용할 수 있습니다.</p>
<p>아래는 r8부터 r29까지 다섯 단계로 쌓아 온 과정입니다. 최근 단계가 위에 오고, 각 표 안에서도 최신 버전이 위에 있습니다.</p>

<h2 id="m5">마일스톤 5 · 서비스 공개 <span class="ms">(r24~r29)</span></h2>
<p>앱을 aquaplanner.kr로 정식 공개하고, 처음 온 사람도 바로 시작할 수 있도록 첫 화면과 가이드 콘텐츠를 갖췄습니다.</p>
{tbl([
('r29','첫 방문 시 빈 어항과 시작 안내 카드(추천 세팅·거북이항·직접 꾸미기·사진으로 시작), 저장한 세팅은 이어서 열기. 가이드 글 10편 추가(언어별 14편), 사이트 로고를 아쿠아플래너로 통일'),
('r28','대표 주소를 https://aquaplanner.kr로 통일'),
('r26~r27','검색 결과에 맞게 페이지 제목·설명 정리'),
('r25','도메인 aquaplanner.kr과 브랜드명 아쿠아플래너 / AquaPlanner / アクアプランナー 확정'),
('r24','3개 언어 사이트 구성: 도감, 가이드 글, 소개, 개인정보처리방침'),
])}

<h2 id="m4">마일스톤 4 · 거북이항 고도화 <span class="ms">(r16~r23)</span></h2>
{tbl([
('r23','육지와 램프 간격 확보, 거북이가 육지로 오를 때 램프에 가려 사라지던 문제 수정'),
('r22','수위와 상관없이 거북이 램프 빛줄기가 보이도록 수정(선형 그라데이션, 최소 길이)'),
('r21','거북이항 기본 수위 80%, 경사로를 계단처럼 오르내리는 동작, 거북이 3종(커먼 머스크·레이저백·테라핀)으로 정리'),
('r20','천장형 조명 추가: 트랙 스팟 3구(45W)·5구(100W), 펜던트 2구(60W)'),
('r19','육지가 수위를 따라 움직임, 수조 밖 거치 시 램프를 더 높게, 히터가 항상 물에 잠기도록(기울임·눕힘, 간격 경고)'),
('r18','육지를 수조 위 거치형·좌우 부착형으로 정리, 자연석 바스킹 삭제, 레이아웃·생물 목록 페이지 나누기(10개씩)'),
('r17','테라핀 세팅 반영: 수조 위 거치형 육지(토퍼)와 낮은 수위, 어색한 구조물 정리'),
('r16','거북이 종을 가정에서 많이 기르는 종 위주로 교체, 육지 모양 개선'),
])}

<h2 id="m3">마일스톤 3 · 생물·구조물 확장 <span class="ms">(r14~r15)</span></h2>
{tbl([
('r15','열대어 24종 추가(새 무늬 9종), 거북이·거북이항 구조물 추가, 거북이항 입문~고수 추천 세팅 4종'),
('r14','사진 분석 뒤 레이아웃에 표시되는 라벨을 생물·수초·구조물별 아이콘으로 표시'),
])}

<h2 id="m2">마일스톤 2 · 화면 구조 정리 <span class="ms">(r12~r13)</span></h2>
{tbl([
('r13','수조 탭 줄바꿈 깨짐 수정, 상세에 장비별 전기세 정리, 상단 버튼을 레이아웃 변경·생물 추가 두 개로 정리'),
('r12','수조 선택을 레이아웃 변경의 수조 탭으로 이동, 상세에 수조·레이아웃·생물 세팅 요약 표시'),
])}

<h2 id="m1">마일스톤 1 · 초보자 안내 <span class="ms">(r8~r11)</span></h2>
{tbl([
('r11','이끼 성장 모델 재작성(시간 단위 계산, 조명·영양·수초 경쟁), 이끼 표현 강화, 날짜만 초기화'),
('r10','생물 상세에서 "권장 값으로 적용" 버튼 추가(필요 장비·수질을 자동으로 맞춤)'),
('r9','입문·초보·중수·고수 추천 세팅을 한 번에 적용하는 기능'),
('r8','자동 배치안에 실제 레이아웃 이미지 사용, 수초 탭 개수 표시 오류 수정'),
])}

<h2 id="next">고도화 방향</h2>
<p>다음 개발은 세 단계로 갑니다. 지금 기능을 더 편하게 만들고, 계산을 실제 어항에 가깝게 다듬은 뒤, 사용자끼리 나누는 서비스로 넓힙니다. 1단계는 현재 앱 구조 안에서 바로 만들 수 있고, 3단계의 갤러리 공유는 로그인과 서버 저장소가 있어야 합니다.</p>
<h3>1단계 · 쓰기 편하게</h3>
<ul class="road">
<li><b>세팅 여러 개 저장</b>: 지금은 하나만 저장됩니다. 이름을 붙여 여러 어항을 저장하고 비교합니다.</li>
<li><b>공유 링크·이미지 저장</b>: 세팅을 주소 하나로 보내거나 어항 그림을 이미지로 저장합니다.</li>
<li><b>물잡이·환수 일정 알림</b>: 세팅에 맞춘 관리 일정을 만들고 달력에 추가합니다.</li>
<li><b>휴대폰 터치 편집 개선</b>: 작은 화면에서 구조물을 옮기고 크기를 바꾸기 쉽게 합니다.</li>
</ul>
<h3>2단계 · 더 정확한 시뮬레이션</h3>
<ul class="road">
<li><b>수질 측정 기록</b>: 실제 측정값을 입력하면 그래프로 보여 주고 시뮬레이션과 비교합니다.</li>
<li><b>수질 항목 확장</b>: GH·KH·인산염을 더해 수초·이끼 계산을 더 정확하게 합니다.</li>
<li><b>성장·번식·질병</b>: 물고기가 자라고 늘어나는 상황과 스트레스에 따른 질병 위험을 보여 줍니다.</li>
<li><b>도감 확대</b>: 생물·수초·장비 종류를 늘리고 자주 찾는 종부터 더합니다.</li>
</ul>
<h3>3단계 · 함께 쓰는 서비스</h3>
<ul class="road">
<li><b>레이아웃 갤러리</b>: 다른 사용자의 어항 세팅을 보고 내 어항으로 불러옵니다.</li>
<li><b>사진 분석 정확도</b>: 실제 어항 사진에서 생물과 수초를 더 정확하게 알아봅니다.</li>
<li><b>앱 설치·오프라인</b>: 홈 화면에 설치하고 인터넷이 없어도 씁니다.</li>
<li><b>새 어항 유형</b>: 해수항, 비바리움·팔루다리움 등으로 넓힙니다.</li>
</ul>
<p class="muted">기능 제안이나 버그 제보는 <a href="about.html">소개·문의</a> 페이지의 메일로 보내 주세요.</p>

<div class="ad-slot" hidden></div>
<a class="cta" href="index.html">🐠 시뮬레이터 열기</a>
<p><a href="articles.html">← 가이드 목록</a></p>
</main>
'''
tail=src[src.find('<footer class="site">'):]
open('devlog.html','w',encoding='utf-8').write(head+body+tail)

# articles.html: add card at end of grid
a=open('articles.html',encoding='utf-8').read()
card='<article class="card"><h3><a href="devlog.html">아쿠아플래너 개발 마일스톤</a></h3><p class="muted" style="margin:4px 0 0">r8부터 r29까지 시뮬레이터가 만들어진 과정과 앞으로의 고도화 방향을 정리했습니다.</p></article>'
anchor='</article></div>'
i=a.find(anchor, a.find('article-layout.html'))
assert i>0
a=a[:i+len('</article>')]+card+a[i+len('</article>'):]
open('articles.html','w',encoding='utf-8').write(a)

# sitemap
s=open('sitemap.xml',encoding='utf-8').read()
s=s.replace('</urlset>','  <url><loc>https://aquaplanner.kr/devlog.html</loc><lastmod>2026-12-01</lastmod></url>\n</urlset>')
open('sitemap.xml','w',encoding='utf-8').write(s)
