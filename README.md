# 수조다 (AquaPlanner / sujoda.kr)

무료 다국어(한국어·영어·일본어) 어항·수조 레이아웃 & 생태 시뮬레이터 정적 웹앱입니다.

## 디렉터리 구조

- `index.html`, `en/index.html`, `ja/index.html` — 언어별 SEO 메타·소개 섹션만 분리된 앱 쉘 (~40KB)
- `app/` — 공통 스타일 및 모듈화된 순수 Vanilla JS 런타임 (빌드 불필요, GitHub Pages·`file://` 모두 호환)
  - `app/styles.css` — 메인 스타일시트 및 자동 생성 라이트 테마 (`ko/en/ja` 공통)
  - `app/error-guard.js` — 런타임 오류 수집 가드 (`version.json`과 버전 동기화)
  - `app/namespace.js` — 단일 공유 네임스페이스(`window.__SJ`) 및 색상/난수 유틸
  - `app/data/` — 정적 카탈로그 데이터 (`i18n.js`, `equipment.js`, `life.js`, `presets.js`, Browser/Node UMD)
  - `app/engine/` — 생태·합사·열평형·성장 엔진(`ecosystem.js`), 질소 사이클·개체 행동(`simulation.js`)
  - `app/render/` — 2D 절차적 일러스트(`artwork.js`), 수조·장비·배선 캔버스 렌더러(`tank.js`)
  - `app/features/` — 추천 세팅(`presets.js`), 온디바이스 사진 분석(`photo.js`), UI·이벤트·저장·공유(`ui.js`)
- `tools/`
  - `tools/sync_app_shells.mjs` — `index.html` ↔ `en/index.html` / `ja/index.html` 구조 동기화 및 검증
  - `tools/theme/` — 라이트 테마 CSS 생성기(`regen_app.py`, `regen_pages.py`) 및 WCAG 명암비 검사(`contrast.js`)
  - `tools/art_import.py` — 하드스케이프 PNG 배경 제거 → WebP 변환 → 윤곽선 폴리곤 추출
  - `tools/coupang-worker/` — 쿠팡 파트너스 링크 변환 Cloudflare Worker
- `tests/` — Node.js 내장 테스트 러너 기반 자동화 테스트 (외부 의존성 없음)

## 주요 명령어

```bash
npm test              # 카탈로그·엔진·쉘·SEO/AdSense·부팅 스모크 테스트 + Coupang Worker 테스트 실행
npm run check:shells  # index.html / en/index.html / ja/index.html 및 버전·자산 동기화 검사
npm run sync:shells   # index.html 변경사항을 en/index.html, ja/index.html에 반영
npm run fish:noindex  # fish-*.html(108개)을 일시 noindex + sitemap.xml 제외 (애드센스 심사 대비)
npm run fish:index    # fish-*.html(108개)을 다시 색인 허용 + sitemap.xml 복구 (승인 후 실행)
npm run sync:coupang  # coupang_items.csv / coupang_links.csv → app/data/coupang.js 반영 및 검증
npm run export:coupang # 전체 219개 품목 CSV(tools/coupang-worker/coupang_items.csv) 갱신 (기존 링크 유지)
```
