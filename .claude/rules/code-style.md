# 코드 스타일 규칙

`eslint.config.js`와 `tsconfig`(strict)를 작성 시점부터 지킨다. 포맷은 `format-on-save` 훅이 처리한다.

- `any` 대신 구체 타입을 쓰고, JSON 응답은 `apiRequest<T>`의 타입 인자로 받는다.
- Promise는 `await`하거나 `void`로 명시한다.
- 색은 Ant Design 테마 토큰(`theme.useToken()`)으로 지정한다. 컴포넌트에 색 값을 직접 쓰지 않는다.
- 화면 문구는 한국어 해요체로 쓴다.
