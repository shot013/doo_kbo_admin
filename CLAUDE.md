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
  shared/api/     # apiRequest(fetch, Bearer 토큰, 401 처리), 응답 타입
  shared/auth/    # 토큰 저장
  features/{name}/ # api.ts(쿼리 훅), 화면 컴포넌트, 표시용 가공 함수
```

## 규칙

- API 주소는 `import.meta.env.VITE_API_BASE_URL`로만 읽는다. 저장소가 공개이므로 비밀 값은 코드와 워크플로에 넣지 않는다.
- 서버 호출은 `shared/api/client.ts`의 `apiRequest`를 거치고, 화면은 TanStack Query 훅으로만 데이터를 받는다.
- 시각은 서버에서 ISO UTC로 받고 화면에는 한국 시간(`Asia/Seoul`)으로 보인다.
- 원본 값을 표시용으로 바꾸는 로직은 컴포넌트 밖 순수 함수로 두고 테스트한다.
- 색은 Ant Design 테마 토큰으로 지정한다. 컴포넌트에 색 값을 직접 쓰지 않는다.
- 커밋/push/PR은 사용자가 요청했을 때만 하고, PR은 `develop` 기준으로 스쿼시 머지한다.
