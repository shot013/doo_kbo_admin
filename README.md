# doo_kbo_admin

> 앱, 서버, 관리자 웹, 수집, 배포를 묶은 전체 구조는 [서버 README](https://github.com/shot013/doo_kbo_scraping_server#전체-구조)에 있습니다.

**직관** 앱의 관리자 웹입니다. 서버, 데이터 수집, DB, 앱 사용 지표를 한곳에서 확인하고, 앱에 띄울 점검이나 강제 업데이트 공지를 관리합니다.

[앱 저장소](https://github.com/shot013/doo_kbo_app) | [API 서버 저장소](https://github.com/shot013/doo_kbo_scraping_server) | [상세 구조도](docs/STRUCTURE.md)

| 항목   | 내용                                                                                       |
| ------ | ------------------------------------------------------------------------------------------ |
| 스택   | React 19, TypeScript 5.8, Vite 6, Ant Design 5, TanStack Query 5, React Router 7, Recharts |
| 화면   | 로그인 외 6개 (개요, 서버, 스크래핑, DB, 앱, 앱 공지)                                      |
| 테스트 | Vitest 테스트 117개 (테스트 파일 25개)                                                     |
| 배포   | `main` 머지 시 포맷, 린트, 테스트, 빌드를 거쳐 GitHub Pages에 배포                         |

앱 사용자 현황과 마케팅은 [앱 README](https://github.com/shot013/doo_kbo_app#사용자-현황과-마케팅)에 있습니다.

## AI 활용 방식

KBO 직관 앱(Flutter 앱, 수집 서버, 관리자 웹)을 혼자 만들면서 AI를 코드 자동완성 도구가 아니라 역할이 나뉜 팀으로 운영했습니다. 기획, 디자인, 리뷰, 개발을 각각 다른 AI 작업자에게 맡기고, 저는 기획안과 디자인 예상도, 운영 배포 세 지점에서만 직접 판단하고 승인했습니다. 이 방식이 흔들리지 않도록 작업 절차와 저장소 규칙, 코드 리뷰 기준을 문서로 만들어 AI가 매번 같은 기준으로 일하게 했고, 문제가 생길 때마다 그 규칙을 고쳐 왔습니다. 그 결과 약 3주 반 동안 PR 226건을 머지하고 앱을 여러 차례 스토어에 출시했으며, 기능 변경은 지라 티켓과 기획 문서로 추적할 수 있습니다.

## 화면

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/images/admin-overview.png" width="400" alt="개요 화면" /><br />개요</td>
    <td align="center" width="50%"><img src="docs/images/admin-entry-notice.png" width="400" alt="앱 공지 화면" /><br />앱 공지</td>
  </tr>
  <tr>
    <td align="center" width="50%"><img src="docs/images/admin-scrape.png" width="400" alt="스크래핑 화면" /><br />스크래핑</td>
    <td align="center" width="50%"><img src="docs/images/admin-server.png" width="400" alt="서버 화면의 API별 현황" /><br />서버 (API별 현황)</td>
  </tr>
  <tr>
    <td align="center" colspan="2"><img src="docs/images/admin-user-history.png" width="600" alt="앱 화면의 사용자 기록 창" /><br />앱 (사용자 기록)</td>
  </tr>
</table>

화면은 예시 데이터 모드(`VITE_USE_MOCK=true`)로 띄운 것이라 숫자는 실제 운영 값이 아닙니다.

| 화면     | 보는 것                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------- |
| 개요     | 서버, 스크래핑, DB, 앱 지표 요약. 수집이 멈췄거나 공지가 앱에 떠 있으면 경고                             |
| 서버     | API별 기능 이름과 호출 수, 평균과 상위 5% 응답 시간, 상태 코드별 횟수, 오류율(5xx), 최근 오류            |
| 스크래핑 | 소스별 성공률, 실패 횟수, 수집 건수, 예정 회차 대비 멈춤과 연속 실패 상태                                |
| DB       | 쿼리별 실행 횟수, 평균과 최대 실행 시간, 전체 시간 중 비중                                               |
| 앱       | 앱 실행 수, 신규 설치 수, 사용자 수, 화면별 진입 순위, 액션별 횟수, 앱 오류, 앱 버전과 OS, 사용자별 기록 |
| 앱 공지  | 점검과 강제 업데이트 공지 목록, 등록, 수정, 삭제                                                         |

지표 화면은 모두 로그인해야 열리고, 조회 기간(오늘, 7일, 30일)을 함께 씁니다. 시각은 UTC로 주고받고 화면에는 한국 시간으로 보여 줍니다. 로딩 중, 오류, 데이터 없음은 `QueryState` 컴포넌트 하나로 구분해서, 데이터가 없는 것과 값이 0인 것을 헷갈리지 않게 했습니다.

## 사용자 기록 모아보기

오류 목록만으로는 사용자가 무엇을 하다가 오류를 만났는지 알기 어려워서, 한 사용자의 기록을 시간순으로 모아 보는 창을 만들었습니다.

- 앱을 설치할 때 만들어지는 임의의 id 하나를 사용자 한 명으로 봅니다. 로그인이 없는 앱이라 이름이나 연락처는 수집하지 않습니다.
- 사용자 목록이나 오류 목록에서 사용자를 누르면 최근 90일의 화면 이동, 액션, 오류를 앱 실행 단위로 묶어 보여 줍니다. 오류에서 열면 그 오류가 난 자리로 바로 이동합니다.
- 기록이 많아도 느려지지 않게 100개씩 나눠 받습니다.

## 점검과 강제 업데이트 공지

앱을 열면 서버가 지금 보여 줄 공지를 하나 골라서 내려 주고, 앱은 그 공지를 팝업으로 띄웁니다. 관리자 웹에서는 이 공지를 만들고 관리합니다.

```mermaid
flowchart LR
  OP["운영자"] -- "등록, 수정, 켜기" --> WEB["관리자 웹<br/>앱 공지 화면"]
  WEB -- "POST /admin/app-notices" --> API["API 서버"]
  APP["직관 앱"] -- "GET /app-notices/active" --> API
  API -- "켜짐 여부, 노출 기간,<br/>최소 버전, 우선순위로<br/>하나 선택" --> APP
```

- 공지 종류는 점검, 강제 업데이트, 그 외 세 가지입니다. 동시에 노출 중인 공지가 여러 개면 점검, 강제 업데이트, 그 외 순서로 하나만 뜹니다.
- 노출 시작 시각과 종료 시각을 정할 수 있고, 노출 중, 예약, 꺼짐, 종료 같은 상태는 서버가 현재 시각을 기준으로 계산합니다.
- 강제 업데이트는 최소 버전을 정해서 그보다 낮은 버전의 앱에만 뜨게 합니다. 이때 수집된 앱 버전 목록과 비교해 경고를 보여 줍니다.
- 작성 중인 공지는 휴대폰 화면 모양으로 미리 볼 수 있고, 공지를 켜기 전에 한 번 더 확인을 받습니다.

## 구조

```
src/
  shared/api/      # apiRequest(fetch, Bearer 토큰, 401 처리), 공통 타입
  shared/auth/     # 토큰 저장, 로그인 상태, 로그인 필요 라우트
  shared/layout/   # 메뉴, 기간, 새로고침 레이아웃, QueryState, 차트
  shared/period/   # 조회 기간
  features/{화면}/ # types.ts(서버 응답 타입), api.ts(데이터 훅), mock.ts(예시 데이터), 화면, 표시용 가공 함수
```

- 화면은 자기 기능의 `api.ts` 훅만 씁니다. 컴포넌트에서 `fetch`를 직접 부르거나 기능끼리 서로 import하는 것은 ESLint 규칙으로 막았습니다.
- 비율, 등급, 묶음처럼 원본 값을 화면용으로 바꾸는 로직은 컴포넌트 밖의 순수 함수로 빼서 테스트합니다.
- API 주소는 빌드할 때 환경 변수(`VITE_API_BASE_URL`)로만 받고, 저장소에는 주소나 비밀 값을 두지 않습니다.

데이터 흐름, 로그인 흐름, 빌드와 배포 그림은 [docs/STRUCTURE.md](docs/STRUCTURE.md), 배포 설정은 [docs/DEPLOY.md](docs/DEPLOY.md)에 있습니다.

## 실행

```
cp .env.example .env.local   # API 주소 설정
npm install
npm run dev
```

`.env.local`에 `VITE_USE_MOCK=true`를 넣으면 서버 없이도 기능별 `mock.ts`의 예시 데이터로 모든 화면을 볼 수 있습니다.

## 테스트와 배포

```
npm run verify   # 포맷, 린트(경고 0개), 테스트, 타입 체크와 빌드
```

GitHub Actions CI는 `develop`에서 `main`으로 가는 릴리스 PR과 `main` push에서만 돕니다. `main`에 머지되면 배포 워크플로가 같은 검사를 한 번 더 돌린 뒤 GitHub Pages에 배포합니다. `develop`으로 가는 기능 PR은 로컬 검증과 AI 리뷰어(`react-reviewer`) 검토를 거쳐 머지합니다. 개발 규칙은 [CLAUDE.md](CLAUDE.md)와 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.
