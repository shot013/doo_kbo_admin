# 아키텍처 규칙

- 서버 호출은 `shared/api/client.ts`의 `apiRequest`만 거치고, 화면은 TanStack Query 훅(`useApi`)으로만 데이터를 받는다. 컴포넌트에서 `fetch`를 직접 부르지 않는다.
- 응답 타입은 `shared/api/types.ts`에 서버 명세(지라 KAN-40 댓글) 그대로 둔다. 명세가 바뀌면 `shared/api/mock.ts`도 같은 PR에서 고친다.
- API 주소는 `import.meta.env.VITE_API_BASE_URL`로만 읽는다. 저장소가 공개이므로 비밀 값은 코드와 워크플로에 넣지 않는다.
- 모든 지표 화면은 `RequireAuth` 아래 라우트에 두고, 새 화면은 `App.tsx` 라우트와 `AppLayout` 메뉴에 함께 등록한다. 아직 서버가 없는 단계 화면은 `shared/layout/stages.ts`로 막는다.
- 조회 기간은 `usePeriod()`에서만 받는다. 시각은 ISO UTC로 주고받고 화면에는 `formatKst`로 한국 시간을 보인다.
- 원본 값을 표시용으로 바꾸는 로직(비율, 등급, 묶음)은 컴포넌트 밖 순수 함수로 두고 테스트한다. 컴포넌트 파일은 컴포넌트만 export한다.
- 로딩·오류·빈 상태는 `QueryState`로 보인다.
