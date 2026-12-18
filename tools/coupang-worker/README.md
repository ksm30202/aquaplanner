# go.sujoda.kr — 쿠팡 파트너스 링크 변환 서버 함수

준비물 목록의 "검색" 링크를 쿠팡 파트너스 링크로 바꿔 주는 Cloudflare Worker입니다.
사이트(GitHub Pages)는 지금처럼 정적으로 두고, 비밀 키가 필요한 부분만 이 함수가 맡습니다.

## 흐름

```
이용자가 "검색" 클릭
  → https://go.sujoda.kr/c?q=어항%20히터&k=gear        (사이트의 AFFILIATE.koTemplate)
  → Worker: 검색어 정리 → 캐시(KV) 확인
       ├ 캐시에 있음 → 바로 302 이동 (API 호출 없음)
       └ 없음 → 쿠팡 검색 페이지 주소로 딥링크 API 호출(HMAC 서명) → link.coupang.com/a/… 받음 → KV에 30일 저장 → 302 이동
  → 쿠팡 검색 결과 (파트너스 추적됨)
```

다음 경우에는 파트너스 링크를 만들지 않고 **네이버쇼핑 일반 검색**으로 보냅니다.

| 경우 | 이유 |
|---|---|
| 생물(`k=stock`) | 살아 있는 생물은 쿠팡에서 팔지 않음 |
| 다른 사이트에서 온 클릭(Referer가 sujoda.kr이 아님) | 남의 사이트에 링크를 심어 수수료를 받는 것처럼 보이는 일 방지, API 사용량 보호 |
| 검색봇·미리보기 봇 | 사람이 아닌 클릭을 파트너스로 보내지 않음(정책 위반 소지) |
| 키 미설정, API 오류, 2.5초 넘는 응답, 쿠팡 주소가 아닌 응답 | 이용자는 항상 어딘가로는 이동해야 하므로 |

Referer가 아예 없는 클릭(개인정보 보호 브라우저)은 허용합니다.

## 인증 (HMAC)

- 헤더: `Authorization: CEA algorithm=HmacSHA256, access-key={ACCESS_KEY}, signed-date={yyMMdd'T'HHmmss'Z' GMT}, signature={hex}`
- 서명할 문자열: `signed-date + HTTP메서드 + 경로 + 쿼리` (쿼리 앞의 `?`는 빼고 이어 붙임)
- 키: `wrangler secret`로만 넣고, 저장소·사이트 코드에는 절대 넣지 않습니다.

## 비용과 한도 (Cloudflare 무료 요금제 기준)

| 항목 | 무료 한도 | 예상 사용 |
|---|---|---|
| Worker 요청 | 하루 10만 건 | "검색" 클릭 수만큼 |
| KV 읽기 / 쓰기 | 하루 10만 / 1천 건 | 읽기 = 클릭 수, 쓰기 = 처음 나온 검색어 수 |
| 쿠팡 API 호출 | 쿠팡 정책에 따름 | 검색어당 30일에 한 번 |

검색어가 사이트 목록(장비·수초·바닥재·장식 이름)에서 나오므로 종류가 수백 개로 한정되어, 캐시가 차면 API 호출이 거의 없습니다.

## 설치 순서

1. 쿠팡 파트너스 가입, 최종 승인 받기 → 파트너스 화면에서 Open API 키(Access/Secret) 발급
2. Cloudflare에 sujoda.kr 도메인 연결(DNS를 Cloudflare로) — 또는 `*.workers.dev` 주소로 먼저 시험
3. 이 폴더에서:
   ```
   npx wrangler login
   npx wrangler kv namespace create LINKS      # 나온 id를 wrangler.toml에 붙여 넣기
   npx wrangler secret put COUPANG_ACCESS_KEY
   npx wrangler secret put COUPANG_SECRET_KEY
   npx wrangler deploy
   ```
4. 시험: 브라우저에서 `https://go.sujoda.kr/c?q=어항%20히터` → 쿠팡으로 가는지, 응답 헤더 `X-Sj-Link: partner` 확인
5. 사이트 `app/features/ui.js`의 `AFFILIATE`에 다음 두 값 넣기
   - `koTemplate: 'https://go.sujoda.kr/c?q={q}&k={k}'`
   - `koNote: '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'` (쿠팡이 요구하는 고지 문구)

## 시작 전 확인할 것

- **딥링크 API 경로·요청·응답 형식과 호출 한도**: `worker.js`의 `DEEPLINK_PATH`와 응답 처리(`data[0].shortenUrl`)는 공개된 구현 사례를 따른 것입니다. 이 작업 환경에서는 쿠팡 공식 도움말(partners.coupang.com → 도움말 → Open API)을 열 수 없어 직접 확인하지 못했으니, 배포 전에 공식 문서와 맞춰 보세요. 다르면 그 두 곳만 고치면 됩니다.
- **고지 문구**: 쿠팡 파트너스의 최신 고지 문구 규정을 확인해 `koNote`에 그대로 넣으세요.
- **검색 결과 페이지 링크 허용 여부**: 상품 페이지가 아니라 검색 결과 페이지로 딥링크를 만드는 방식입니다. 파트너스 이용 약관에 어긋나지 않는지 확인하세요.

## API 키가 없을 때: 개별 상품 & 카테고리 링크 연결 (CSV 자동 동기화)

쿠팡 파트너스 Open API는 판매 실적 조건을 채워야 키가 나옵니다. 그 전에는 파트너스 화면에서 직접 만든 단축 링크(`https://link.coupang.com/a/…`)를 CSV에 채우고 `npm run sync:coupang`으로 `app/data/coupang.js`에 반영합니다.

1. **개별 상품 링크 (219개 전 품목)**: `coupang_items.csv`를 엑셀이나 에디터로 열어 원하는 품목의 "쿠팡 검색 주소"로 상품을 찾고, 쿠팡 파트너스 → 링크 생성에서 발급받은 `https://link.coupang.com/a/…` 링크를 마지막 열에 붙여 넣습니다. (전부 한 번에 채우지 않고 인기 품목부터 점진적으로 채워도 바로 반영됩니다.)
2. **카테고리 폴백 링크 (21개 종류)**: `coupang_links.csv`의 마지막 열에 종류별 링크를 넣으면, 아직 개별 상품 링크가 비어 있는 품목이나 맞춤 크기 수조에 기본으로 적용됩니다.
3. **코드 반영**: 프로젝트 루트에서 `npm run sync:coupang`을 실행하면 링크 형식을 검증한 뒤 `app/data/coupang.js`를 자동 갱신합니다. (새 카탈로그 품목이 추가되면 `npm run export:coupang`으로 기존 링크를 유지한 채 CSV를 갱신할 수 있습니다.)
4. 링크가 연결된 한국어 항목은 준비물 목록에 `쿠팡 상품 ›`(개별 링크) 또는 `쿠팡 ›`(카테고리 링크) 버튼과 `rel="sponsored"` 및 쿠팡 파트너스 고지 문구가 자동 표시됩니다. 링크가 없는 품목과 생물은 네이버쇼핑 일반 검색으로 남습니다.

나중에 API 키가 나오면 위의 서버 함수로 옮길 수 있습니다(`koTemplate` 설정). 둘 다 있으면 직접 넣은 링크가 먼저 쓰입니다.

## 시험

```
node worker.test.mjs
```

네트워크 없이 가짜 API·가짜 KV로 서명 형식, 캐시, 모든 우회 경로(생물·외부 사이트·봇·오류·지연)를 확인합니다.
