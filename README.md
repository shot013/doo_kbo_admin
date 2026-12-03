# doo_kbo_admin

> 전체 구조(앱 · 서버 · 관리자 웹 · 수집 · 배포): [서버 README의 전체 구조](https://github.com/shot013/doo_kbo_scraping_server#전체-구조)

KBO 직관 앱 **직관**의 관리자 웹입니다. 운영자가 서버, 데이터 수집, DB, 앱 사용 지표를 한 곳에서 보고, 앱에 띄울 점검·강제 업데이트 공지를 관리합니다.

[앱 저장소](https://github.com/shot013/doo_kbo_app) · [API 서버 저장소](https://github.com/shot013/doo_kbo_scraping_server) · [상세 구조도](docs/STRUCTURE.md)

| 항목   | 내용                                                                                       |
| ------ | ------------------------------------------------------------------------------------------ |
| 스택   | React 19, TypeScript 5.8, Vite 6, Ant Design 5, TanStack Query 5, React Router 7, Recharts |
| 화면   | 로그인 + 6개 (개요, 서버, 스크래핑, DB, 앱, 앱 공지)                                       |
| 테스트 | Vitest 테스트 88개 (테스트 파일 22개)                                                      |
| 배포   | `main` 머지 → 포맷 · 린트 · 테스트 · 빌드 → GitHub Pages                                   |

## 화면

<!-- 스크린샷을 넣을 때: docs/images/에 파일을 두고 칸의 글자를 <img src="docs/images/파일명.png" width="400" alt="화면 이름" />로 바꾼다. -->
<table>
  <tr>
    <td align="center" width="50%">(스크린샷 자리)<br />개요</td>
    <td align="center" width="50%">(스크린샷 자리)<br />앱 공지</td>
  </tr>
  <tr>
    <td align="center" width="50%">(스크린샷 자리)<br />스크래핑</td>
    <td align="center" width="50%">(스크린샷 자리)<br />앱</td>
  </tr>
</table>

| 화면     | 보는 것                                                                             |
| -------- | ----------------------------------------------------------------------------------- |
| 개요     | 서버 · 스크래핑 · DB · 앱 지표 요약, 수집이 멈췄거나 공지가 앱에 떠 있으면 경고     |
| 서버     | API별 호출 수, 평균 · 상위 5% 응답 시간, 상태 코드별 횟수, 오류율(5xx), 최근 오류   |
| 스크래핑 | 소스별 성공률 · 실패 횟수 · 수집 건수, 예정 회차 대비 멈춤 · 연속 실패 상태         |
| DB       | 쿼리별 실행 횟수, 평균 · 최대 실행 시간, 전체 시간 비중                             |
| 앱       | 앱 시작 · 새 설치 · 사용자 수, 화면별 진입 순위, 액션별 횟수, 앱 오류, 앱 버전 · OS |
| 앱 공지  | 점검 · 강제 업데이트 공지 목록, 등록 · 수정 · 삭제                                  |

모든 지표 화면은 로그인 뒤에만 열리고, 조회 기간(오늘, 7일, 30일)을 같이 씁니다. 시각은 UTC로 주고받고 화면에는 한국 시간으로 보입니다. 로딩, 오류, 데이터 없음은 같은 컴포넌트(`QueryState`)로 구분해 보여 줘서, 데이터가 없는 것을 0으로 읽지 않게 합니다.

## 점검 · 강제 업데이트 공지

앱을 열 때 서버가 지금 띄울 공지를 하나 골라 주고, 앱은 그 공지를 팝업으로 보입니다. 관리자 웹은 그 공지를 만들고 관리합니다.

```mermaid
flowchart LR
  OP["운영자"] -- "등록 · 수정 · 켜기" --> WEB["관리자 웹<br/>앱 공지 화면"]
  WEB -- "POST /admin/app-notices" --> API["API 서버"]
  APP["직관 앱"] -- "GET /app-notices/active" --> API
  API -- "켜짐 · 노출 기간 · 최소 버전 · 우선순위로 하나 선택" --> APP
```

- 종류는 점검, 강제 업데이트, 그 외 세 가지입니다. 여러 개가 동시에 노출 중이면 점검 > 강제 업데이트 > 그 외 순서로 하나만 뜹니다.
- 노출 시작·종료 시각을 정할 수 있고, 상태(노출 중, 예약, 꺼짐, 종료)는 서버가 현재 시각으로 계산합니다.
- 강제 업데이트는 최소 버전을 정해 그보다 낮은 앱에만 뜨게 합니다. 수집된 앱 버전 목록과 비교해 경고를 보입니다.
- 작성 중인 공지를 휴대폰 화면 모양으로 미리 보고, 켜기 전에 한 번 더 확인합니다.

## 구조

```
src/
  shared/api/      # apiRequest(fetch, Bearer 토큰, 401 처리), 공통 타입
  shared/auth/     # 토큰 저장, 로그인 상태, 로그인 필요 라우트
  shared/layout/   # 메뉴 · 기간 · 새로고침 레이아웃, QueryState, 차트
  shared/period/   # 조회 기간
  features/{화면}/ # types.ts(서버 응답 타입), api.ts(데이터 훅), mock.ts(예시 데이터), 화면, 표시용 가공 함수
```

- 화면은 자기 기능의 `api.ts` 훅만 쓰고, 컴포넌트에서 `fetch`를 직접 부르지 않습니다. 기능끼리 서로 import하지 않습니다. 둘 다 ESLint 규칙으로 막습니다.
- 비율, 등급, 묶음처럼 원본 값을 표시용으로 바꾸는 로직은 컴포넌트 밖 순수 함수로 두고 테스트합니다.
- API 주소는 빌드 때 환경 변수(`VITE_API_BASE_URL`)로만 받습니다. 저장소에는 주소와 비밀 값을 두지 않습니다.

데이터 흐름, 로그인 흐름, 빌드와 배포 그림은 [docs/STRUCTURE.md](docs/STRUCTURE.md), 배포 설정은 [docs/DEPLOY.md](docs/DEPLOY.md)에 있습니다.

## 실행

```
cp .env.example .env.local   # API 주소 설정
npm install
npm run dev
```

`.env.local`에 `VITE_USE_MOCK=true`를 두면 서버 없이 기능별 `mock.ts`의 예시 데이터로 모든 화면을 띄웁니다.

## 테스트와 배포

```
npm run verify   # 포맷 → 린트(경고 0개) → 테스트 → 타입 체크 · 빌드
```

GitHub Actions CI는 `develop` → `main` 릴리스 PR과 `main` push에서 돕니다. `main`에 머지되면 배포 워크플로가 같은 검사를 다시 돌린 뒤 GitHub Pages에 배포합니다. `develop`으로 가는 기능 PR은 로컬 검증과 AI 리뷰어(`react-reviewer`) 검토를 거쳐 머지합니다. 개발 규칙은 [CLAUDE.md](CLAUDE.md)와 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.
