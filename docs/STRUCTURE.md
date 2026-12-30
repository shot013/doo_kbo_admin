# 구조도

관리자 웹(doo_kbo_admin)이 어떻게 생겼고 데이터가 어디로 흐르는지 그림으로 정리한 문서다. 구조가 바뀌는 PR에서 이 문서도 함께 고친다.

## 1. 전체 구성

```mermaid
flowchart LR
  admin["관리자 (브라우저)"] -->|"HTTPS"| pages["GitHub Pages<br/>관리자 웹 화면 파일"]
  admin -->|"HTTPS, Bearer 토큰"| cf["CloudFront<br/>HTTPS 주소"]
  cf -->|"HTTP 3651"| server["운영 서버 (EC2)<br/>doo_kbo_scraping_server"]
  server --> db[("PostgreSQL<br/>지표 집계 테이블")]
  oldapp["구버전 앱"] -->|"HTTP 3651 직접"| server
  newapp["새 버전 앱 (2.0.1~)"] -->|"HTTPS"| cf
```

관리자 웹은 화면 파일만 GitHub Pages에서 받고, 데이터는 브라우저가 CloudFront를 거쳐 운영 서버의 `/admin/*` API에서 직접 받는다. 서버는 요청을 모아 DB에 집계해 두고, 관리자 웹은 그 집계만 읽는다.

## 2. 폴더와 계층

```mermaid
flowchart TB
  main["main.tsx<br/>시작점, 예시 데이터 모드면 mocks.ts 로드"] --> app["App.tsx<br/>테마, 쿼리 클라이언트, 라우트"]
  app --> features
  app --> shared
  subgraph features["features/ (화면 단위)"]
    direction LR
    auth["auth<br/>로그인 화면"]
    overview["overview<br/>개요"]
    server["server<br/>API 호출, 오류"]
    scrape["scrape<br/>모듈별 현황, 오류"]
    db["db<br/>쿼리별 호출, 응답속도"]
    appf["app<br/>앱 지표 4개 탭, AI 질문 채점(ask/)"]
    notices["appNotices<br/>앱 공지 등록·켜기·끄기"]
  end
  subgraph shared["shared/ (공통)"]
    direction LR
    api["api<br/>apiRequest, 공통 타입, 예시 데이터 등록"]
    sauth["auth<br/>토큰, 로그인 상태, 접근 제한"]
    layout["layout<br/>메뉴, 기간 바, 차트, 상태 표시"]
    period["period<br/>조회 기간"]
    format["format<br/>시각, 비율, 등급 표시"]
    sstatus["scrapeStatus<br/>지금 수집 상태(개요·스크래핑 공용)"]
    snotice["appNotices<br/>공지 목록, 진입 차단 경고(개요·앱 공지 공용)"]
  end
  features --> shared
```

화면은 `features/`에 기능별로 두고, 여러 화면이 같이 쓰는 것은 `shared/`에 둔다. 화살표 방향으로만 가져다 쓸 수 있다. `shared`가 `features`를 쓰거나 기능끼리 서로 쓰면 린트가 막는다.

기능 폴더 하나는 이렇게 생겼다.

```mermaid
flowchart LR
  page["XxxPage.tsx<br/>화면"] --> hooks["api.ts<br/>쿼리 키와 데이터 훅"]
  page --> sections["sections/*.tsx<br/>화면이 길면 나눈 탭·카드·표"]
  sections --> hooks
  page --> helpers["가공 함수 (.ts)<br/>합계, 등급, 이름표 등, 테스트 있음"]
  sections --> helpers
  hooks --> types["types.ts<br/>서버 응답 타입"]
  hooks --> client["shared/api/client.ts<br/>apiRequest"]
  mock["mock.ts<br/>예시 데이터"] --> types
```

화면이 250줄을 넘으면 탭·카드·표 묶음을 같은 기능의 `sections/`로 나눈다(지금은 서버 화면의 API 호출 탭). 앱 화면의 AI 질문 탭은 자기 타입·훅·예시 데이터가 따로 있어 `features/app/ask/`에 한 벌로 둔다. 화면은 자기 기능의 `api.ts` 훅만 부르고, 훅이 `apiRequest`로 서버를 호출한다. 응답 모양은 `types.ts`에 서버 명세 그대로 적고, 명세가 있는 지라 키(KAN-40, 41, 43, 72, 134, 187)를 파일 머리 주석에 둔다.

## 3. 로그인 흐름

```mermaid
sequenceDiagram
  actor A as 관리자
  participant L as 로그인 화면
  participant C as apiRequest
  participant S as 서버 /admin/auth/login
  participant T as 토큰 저장소 (메모리 + localStorage)
  A->>L: 아이디, 비밀번호 입력
  L->>C: POST /admin/auth/login
  C->>S: 요청
  alt 맞음
    S-->>C: accessToken
    C-->>L: 성공
    L->>T: 토큰과 만료 시각 저장
    L->>A: 원래 가려던 화면(주소의 ? 뒤까지)으로 이동
  else 틀림 (401) 또는 여러 번 틀림 (429)
    S-->>C: 401 / 429
    C-->>L: ApiError
    L->>A: 안내 문구 표시
  end
```

로그인하지 않은 상태로 지표 화면 주소를 열면 `RequireAuth`가 로그인 화면으로 보낸다. 로그인 뒤에는 처음 열려던 화면으로 돌아간다. 로그인 요청의 401은 "비밀번호가 맞지 않아요" 안내만 하고 돌아갈 주소는 지우지 않는다. 토큰이 만료돼 돌아온 경우에는 로그인 화면에 그 이유를 알린다. 브라우저가 저장소를 막아 두면 토큰을 메모리에만 들고, 새로 고치면 다시 로그인해야 한다고 알린다.

## 4. 지표 조회 흐름

```mermaid
sequenceDiagram
  actor A as 관리자
  participant P as 화면 (예: 서버)
  participant Q as 데이터 훅 (TanStack Query)
  participant C as apiRequest
  participant S as 서버 /admin/*
  A->>P: 메뉴 선택, 기간 선택
  P->>Q: useEndpoints({from, to, scope})
  Q->>C: 캐시에 없으면 요청
  C->>S: GET + Authorization: Bearer 토큰
  alt 성공
    S-->>C: JSON
    C-->>Q: 데이터
    Q-->>P: 표와 차트 그리기
  else 토큰 만료 (401)
    S-->>C: 401
    C->>C: 토큰 삭제
    C-->>A: 로그인 화면으로 이동 (만료 안내, 로그인 뒤 같은 화면)
  else 그 밖의 오류, 연결 끊김, 15초 시간 초과
    S-->>C: 4xx / 5xx / 응답 없음
    C-->>P: 한국어 오류 문구(서버 원문은 작은 글씨)와 다시 시도 버튼
  end
```

DB 화면도 같은 흐름이다. 쿼리별 현황(`/admin/db/queries`)을 정렬 기준(전체 시간, 호출, 평균, 최대)과 함께 받아 표를 그리고, 행을 고르면 그 쿼리의 추이(`/admin/db/timeseries?queryId=`)를 따로 받아 차트를 그린다. 서버는 Postgres의 pg_stat_statements를 매시 정각에 읽어 1시간 단위로 쌓아 둔 값을 내려주고, 수집이 아직 꺼져 있으면(`enabled: false`) 화면은 "수집 준비 중" 안내를 보인다.

기간(오늘, 7일, 30일, 직접 선택)은 `usePeriod()` 한곳에서 정해 모든 화면이 같이 쓴다. 서버와는 UTC 시각으로 주고받고 화면에는 한국 시간으로 보인다. 새로고침 버튼은 기간 끝을 지금으로 다시 잡고 받아 둔 조회를 모두 다시 받는다. 직접 선택도 끝 날짜가 오늘이면 지금까지로 잡고, 달력은 미래와 서버 한도(92일)를 넘는 날을 고를 수 없다. 버튼 옆에 숫자의 기준 시각을 보인다. 4xx 오류는 다시 보내지 않고, 그 밖의 실패는 한 번 다시 보낸다.

### 앱 지표 흐름

```mermaid
flowchart LR
  phone["앱 2.0.1~<br/>시작, 화면, 액션, 오류 이벤트"] -->|"POST /app-events 묶음 전송"| srv["서버<br/>원본 90일 + 1시간·하루 집계"]
  page["앱 화면<br/>기간 + 앱 버전·플랫폼 필터"] -->|"GET /admin/app/*"| srv
  ov["개요<br/>오늘 사용자, 앱 오류"] -->|"GET /admin/overview"| srv
  list["사용자 시작 탭<br/>사용자 목록"] -->|"GET /admin/app/installs"| srv
  list -->|"사용자 누르기"| drawer
  err["오류 탭<br/>사용자 열"] -->|"사용자 누르기 (누른 오류 함께)"| drawer
  drawer["사용자 기록 창<br/>요약 + 최근 90일 기록"] -->|"GET /admin/app/installs/:id<br/>GET /admin/app/installs/:id/events"| srv
```

앱이 모아 보낸 이벤트를 서버가 집계해 두고, 관리자 웹의 앱 화면은 집계 결과만 읽는다. 앱 화면은 탭 줄 아래에서 고른 앱 버전과 플랫폼을 네 탭(사용자 시작, 페이지 진입, 유저 액션, 오류)의 모든 조회에 함께 붙인다. 라우트 이름과 이벤트 이름, 이벤트와 함께 온 값(누른 곳, 결과 등)은 `features/app/display.ts`의 이름표로 한국어 이름을 보이고, 이름표에 없으면 원본을 그대로 보인다. 앱이 보내는 이름이나 값이 늘면 이 이름표도 고친다. 서버 명세는 지라 KAN-43 댓글에 있다.

사용자 1명은 설치 1개(앱이 처음 실행할 때 만드는 설치 id)다. 사용자 목록은 기간과 필터를 따르고, 사용자를 누르면 오른쪽에서 사용자 기록 창이 열린다. 기록 창은 기간과 필터를 적용하지 않고 그 설치의 요약과 최근 90일 기록을 따로 받는다. 기록은 100개씩 받아 실행별로 묶어 보이고(`features/app/history.ts`), "이전 기록 더 보기"와 "더 새 기록 보기"로 앞뒤를 이어 받는다. 오류 탭에서 열면 서버가 그 오류가 있는 자리의 묶음을 주고, 창은 그 줄까지 내려가 표시한다. 서버 명세는 지라 KAN-134 댓글에 있다.

### AI 질문 채점 흐름

```mermaid
sequenceDiagram
  actor A as 관리자
  participant T as 앱 화면 AI 질문 탭
  participant W as 채점 창
  participant S as 서버 /admin/ask-record
  T->>S: GET summary, questions (조회 기간, 거르기, 쪽)
  S-->>T: 오답률 숫자, 모델별 숫자, 질문 목록
  A->>T: 질문 누르기
  T->>W: 목록에 있던 질문 글·결과를 바로 보이기
  W->>S: GET questions/:id
  S-->>W: 답 문장, SQL, 저장된 SQL로 다시 찾은 표
  A->>W: 맞음 / 틀림 / 모르겠음
  W->>S: POST questions/:id/grade
  W->>S: GET questions/next (다음 채점 전 질문)
  S-->>W: 다음 질문, 없으면 창을 닫고 알림
```

앱의 기록 질문에 AI가 한 답을 사람이 채점하고 오답률(틀림 ÷ (맞음 + 틀림))을 본다. 앱 버전·플랫폼 필터는 이 탭에 없고 조회 기간만 따른다. 모델별 오답률은 기간과 상관없이 채점한 것 전부를 센다. 질문 글은 주소와 브라우저 저장소에 남기지 않는다. 서버 명세는 지라 KAN-187 댓글에 있고, 서버가 운영에 배포될 때까지는 `shared/layout/stages.ts`로 예시 데이터 모드에서만 탭을 보인다.

### 앱 공지 흐름

관리자 웹에서 처음으로 데이터를 바꾸는 화면이다. 여기서 켠 공지는 앱(2.1.0~)을 열 때 진입을 막는 팝업으로 뜬다.

```mermaid
sequenceDiagram
  actor A as 관리자
  participant P as 앱 공지 화면
  participant S as 서버 /admin/app-notices
  participant M as 앱 (2.1.0~)
  A->>P: 새 공지, 수정, 켜기 스위치
  alt 켜는 경우
    P->>A: 확인 창 (기간과 대상 다시 보여 주기)
    A->>P: 켜기
  end
  P->>S: POST (등록, 수정, 켜기·끄기, 삭제)
  S-->>P: 바뀐 공지
  P->>S: 목록 다시 받기 (GET)
  M->>S: GET /app-notices/active (앱을 열 때)
  S-->>M: 띄울 공지 하나 또는 없음
```

목록의 상태(노출 중, 예약, 꺼짐, 종료)는 서버가 지금 시각으로 계산해 준다. 노출 중인 공지가 있으면 앱 공지와 개요 화면 맨 위에 빨간 경고가 뜨는데, 두 화면이 같이 쓰므로 목록 조회와 경고는 `shared/appNotices`에 있고 등록·수정·삭제와 폼은 `features/appNotices`에 있다. 노출 기간은 브라우저 시간대와 관계없이 한국 시간으로 고르고 보인다. 이 화면은 조회 기간과 무관해 상단 기간 선택을 숨긴다. 서버 명세는 지라 KAN-100 댓글(v1, 목록 페이징은 v2)에 있다. 공지는 많지 않아 목록을 한 번에(최대 1000개) 받는다.

## 5. 예시 데이터 모드

```mermaid
flowchart LR
  env{"VITE_USE_MOCK=true?"}
  env -->|"예"| mocks["mocks.ts가 기능별 mock.ts 등록"] --> reg["mockRegistry"]
  env -->|"아니오"| real["운영 서버 호출"]
  c["apiRequest"] --> env
  reg -->|"경로별 예시 응답"| c
```

서버 없이 화면을 띄울 때 쓴다. 등록 경로에 `:id` 같은 자리 표시를 쓸 수 있고(앱 공지 수정·삭제), 앱 공지 예시 데이터는 브라우저를 새로 고치면 처음 상태로 돌아간다. 서버가 아직 운영에 없는 화면은 `shared/layout/stages.ts`로 이 모드에서만 메뉴에 보이게 할 수 있다(지금은 앱 화면의 AI 질문 탭). 예시 데이터 코드는 이 모드에서만 불러오므로 운영 빌드에는 들어가지 않는다. 테스트 계정은 `test-admin` / `test1234`이고 운영 계정과는 상관없다.

## 6. 빌드와 배포

```mermaid
flowchart LR
  pr["기능 PR → develop"] --> review["npm run verify + react-reviewer<br/>(CI 없음)"]
  review -->|"스쿼시 머지"| dev["develop"]
  dev --> rel["릴리스 PR → main"]
  rel --> ci["CI<br/>포맷 → 린트 → 테스트 → 빌드"]
  rel -->|"머지"| deploy["Deploy GitHub Pages 워크플로<br/>저장소 변수 VITE_API_BASE_URL로 빌드"]
  deploy --> live["https://shot013.github.io/doo_kbo_admin/"]
```

`develop`으로 가는 PR에서는 CI가 돌지 않는다. `develop`에 머지해도 배포되지 않는다. `main`에 머지될 때만 GitHub Pages로 배포된다. 자세한 절차와 처음 설정은 `docs/DEPLOY.md`.
