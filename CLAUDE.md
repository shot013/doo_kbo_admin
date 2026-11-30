# CLAUDE.md

@doo_kbo_harness_kit/KIT_RULES.md

위 키트 공통 규칙이 이 저장소의 첫 단계 규칙이다. 이 파일은 그것을 doo_kbo_admin(관리자 웹)에 맞게 구체화한 것이다. 클론에 키트가 없으면 저장소 루트에 `https://github.com/shot013/doo_kbo_harness_kit.git`의 `develop`을 `doo_kbo_harness_kit/`로 클론한다.

## 명령어

```
npm install                                   # 의존성 설치
npm run dev                                   # 개발 서버 (http://localhost:5173/doo_kbo_admin/)
npm run format:check                          # 포맷 체크 (npm run format으로 자동 포맷)
npm run lint                                  # 정적 분석, 경고 0개
npm run test                                  # 전체 테스트 (Vitest)
npx vitest run <path> -t "<name>"             # 단일 파일/테스트
npm run build                                 # 타입 체크 + 빌드
npm run verify                                # CI와 같은 검사 전체
```

CI(`.github/workflows/ci.yaml`)는 `main`/`develop`으로의 PR/push에서 포맷 → 린트 → 테스트 → 빌드를 실행한다. 배포는 `docs/DEPLOY.md`.

## 아키텍처

React + TypeScript + Vite, Ant Design, TanStack Query, React Router(해시 라우팅), Recharts. GitHub Pages 정적 호스팅.

```
src/
  shared/api/      # apiRequest(fetch, Bearer 토큰, 401 처리), 공통 타입, 예시 데이터 등록
  shared/auth/     # 토큰 저장, AuthContext, RequireAuth
  shared/layout/   # AppLayout(메뉴·기간·새로고침), QueryState, 차트
  shared/period/   # 조회 기간(오늘/7일/30일/직접 선택)
  features/{name}/ # types.ts, api.ts(데이터 훅), mock.ts, 화면, 표시용 가공 함수
  mocks.ts         # 예시 데이터 모드에서만 불러오는 기능별 mock 모음
```

`VITE_USE_MOCK=true`면 기능별 `mock.ts`의 예시 데이터로 전체 화면을 띄운다. 사람용 규약은 `CONTRIBUTING.md`, 구조도는 `docs/STRUCTURE.md`.

## 작업 규칙

- 완료 기준은 `npm run verify` 통과와, 화면이 바뀌었다면 `VITE_USE_MOCK=true`로 띄워 확인한 것이다.
- 새 코드를 쓰기 전에 `src/shared`에 같은 일을 하는 것이 있는지 먼저 찾는다.
- 라이브러리를 추가하면 이유를 `MEMORY.md` 결정 사항에 한 줄 남긴다.

## 키트와 다른 점

- `.claude/rules/*`는 Claude Code가 자동 로드하므로 `@` import하지 않는다.
- 브랜치 접두사에 `claude/`, 커밋 타입에 `ci`를 허용하고, 커밋 subject는 한국어로 시작해도 된다 (`.claude/hooks/guard-git.sh`).
