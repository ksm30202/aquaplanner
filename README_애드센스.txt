[GitHub Pages] 이 폴더 내용을 저장소 루트에 올리면 됩니다. CNAME(aquaplanner.kr)·.nojekyll·404.html 포함.
              web.config 는 IIS 전용이라 GitHub Pages 에서는 무시됩니다(지워도 무방).

================ 배포 체크리스트 (2026-11-30 기준) ================
[완료] 애드센스 게시자 ID ca-pub-5927461367586003 → 모든 페이지 + ads.txt
[완료] 파비콘 · 공유 미리보기(og) · 404 페이지 · 보안 헤더 · gzip 압축 (web.config)
[완료] 도메인 https://aquaplanner.kr → robots.txt · sitemap.xml · canonical · hreflang · og:url
[남음] HTTPS 인증서 적용 후 web.config 안의 <rewrite>, HSTS 주석 풀기 (URL Rewrite 모듈 필요)
[남음] 애드센스 > 개인정보 보호 및 메시지 > 유럽 규정 메시지 켜기 (EEA·영국·스위스 동의 창)
[남음] Google Search Console · 네이버 서치어드바이저 등록 후 sitemap.xml 제출
===================================================================

어항 시뮬레이터 — 애드센스 적용 안내
=====================================

[파일 구성]
index.html            시뮬레이터 본체 (광고 자리 2곳: 홈 하단, 상점 목록 하단)
                      index.html?lang=en / ?lang=ja 로 열면 해당 언어로 시작
en/, ja/              아래 콘텐츠 페이지의 영어·일본어판 (같은 파일 이름)
img/                  도감 그림 128장 (꼭 함께 업로드)
guide.html            생물 90종·수초·유목 도감
articles.html         가이드 목록
article-*.html        가이드 글 4편 (물잡이, 합사, 저서어·바닥재, 여과기)
about.html            소개·문의
privacy.html          개인정보처리방침 (애드센스·쿠키 고지 포함)
ads.txt               애드센스 승인 후 게시자 ID로 수정
robots.txt / sitemap.xml   도메인 주소로 수정

[1단계] 배포 전 직접 고칠 곳
  - 모든 .html 의 ca-pub-5927461367586003  → 애드센스 게시자 ID  (en/, ja/ 폴더 안 파일 포함)
    (index.html 은 <head> 의 meta 태그와 window.ADSENSE_CLIENT 두 곳)
  - robots.txt, sitemap.xml 의 aquaplanner.kr → 실제 도메인
  - ads.txt 의 pub-5927461367586003 → 게시자 ID (ca- 없이 pub- 부터)

[2단계] 내 도메인에 올리기
  - Windows IIS 에 올릴 때: 폴더 전체를 C:\inetpub\wwwroot\<사이트 폴더> 에 복사합니다.
    web.config 가 함께 들어가야 합니다 (기본 문서·이미지 형식 설정).
    IIS 는 등록되지 않은 확장자(.webp 등)를 404 로 막으므로, 도감 그림은 .jpg 로 되어 있습니다.
  - 폴더 전체를 웹호스팅(Cloudflare Pages, Netlify, 일반 호스팅 등)에 업로드
  - 직접 소유한 도메인을 연결하는 것을 권장합니다.
    ads.txt 를 도메인 최상위에 둘 수 있어야 합니다.
  - https 로 접속되는지 확인

[3단계] 애드센스 신청
  - 애드센스 > 사이트 > 사이트 추가 → 도메인 입력
  - 승인 확인용 코드는 이미 <head> 의 meta 태그로 들어가 있습니다 (ID만 바꾸면 됨)
  - 심사는 보통 수일~수주 걸립니다.

[4단계] 승인 후 광고 단위 연결
  - 애드센스 > 광고 > 광고 단위 기준 > 디스플레이 광고(반응형) 생성
  - 생성된 코드의 data-ad-slot 숫자를
      index.html : window.ADSENSE_SLOTS = { home: '숫자', shop: '숫자' }
      나머지 페이지 : window.ADSENSE_SLOTS = { content: '숫자' }
    에 넣으면 해당 자리에 광고가 나옵니다. 비워두면 그 자리는 숨겨집니다.
  - 자동광고(Auto ads)는 끄거나, 켜더라도 수조 화면 위에 광고가 겹치지 않는지 꼭 확인하세요.
    수조·버튼 바로 옆 광고는 오클릭 정책 위반 위험이 있습니다.

[주의]
  - "광고를 눌러 주세요" 같은 클릭 유도 문구는 금지입니다.
  - 가이드 글은 초안입니다. 직접 기른 경험, 내 어항 사진, 실패담을 덧붙여
    내 글로 다듬을수록 '가치가 낮은 콘텐츠' 거절 가능성이 줄어듭니다.
  - 유럽(EEA)·영국·스위스 방문자에게 맞춤 광고를 내보내려면 인증된 동의 관리 플랫폼(CMP)이
    필요합니다. 애드센스 > 개인정보 보호 및 메시지 에서 구글 자체 동의 메시지를 켤 수 있습니다.
  - 파일로 직접 열면(file://) 광고는 불러오지 않고 시뮬레이터만 동작합니다.
