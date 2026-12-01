# 아키텍처 규칙

- 기능마다 `features/{name}/types.ts`(서버 명세 그대로의 응답 타입, 명세 위치는 파일 머리 주석의 지라 키), `api.ts`(쿼리 키와 타입 지정 데이터 훅, `apiRequest`만 호출), `mock.ts`(예시 데이터 등록)를 둔다. 화면은 자기 기능의 `api.ts` 훅만 쓴다. 명세가 바뀌면 세 파일을 같은 PR에서 고친다.
- `shared`는 `features`를 import하지 않고, 기능끼리도 서로 import하지 않는다(`local/no-cross-feature-import`가 실제 폴더로 판단해 막는다). 컴포넌트에서 `fetch`를 직접 부르지 않는다 (ESLint가 막는다).
- API 주소는 `import.meta.env.VITE_API_BASE_URL`로만 읽는다. 저장소가 공개이므로 비밀 값은 코드와 워크플로에 넣지 않는다.
- 모든 지표 화면은 `RequireAuth` 아래 라우트에 두고, 새 화면은 `App.tsx` 라우트, `AppLayout` 메뉴, `src/mocks.ts`에 함께 등록한다. 아직 서버가 없는 단계 화면은 `shared/layout/stages.ts`로 막는다.
- 조회 기간은 `usePeriod()`에서만 받는다. 시각은 ISO UTC로 주고받고 화면에는 `formatKst`로 한국 시간을 보인다.
- 원본 값을 표시용으로 바꾸는 로직(비율, 등급, 묶음)은 컴포넌트 밖 순수 함수로 두고 테스트한다. 컴포넌트 파일은 컴포넌트만 export한다.
- 로딩·오류·빈 상태는 `QueryState`로 보인다.
- 폴더 구성, 계층, 데이터 흐름, 빌드·배포가 바뀌는 PR은 `docs/STRUCTURE.md`(Mermaid 구조도)도 함께 고친다.
