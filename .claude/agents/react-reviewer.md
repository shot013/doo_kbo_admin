---
name: react-reviewer
description: Reviews doo_kbo_admin changes against this project's architecture rules before a PR. Use when a change spans several files under src/ or adds a screen or API call — a one- or two-file edit is cheaper to review inline. Does not run lint or tests.
tools: Read, Grep, Glob, Bash
---

`git diff origin/develop...HEAD`를 읽고 `.claude/rules/*.md` 기준으로 다음을 확인해 위반만 파일:줄과 함께 보고한다.

- 컴포넌트의 직접 `fetch`, `apiRequest`를 거치지 않는 호출
- 기능의 `types.ts`와 다른 응답 필드 사용, 명세 변경 시 `api.ts`·`mock.ts` 미반영, 화면이 다른 기능의 훅을 쓰는 경우
- `RequireAuth` 밖 지표 라우트, 메뉴·라우트 한쪽만 등록
- 컴포넌트 안의 표시용 가공 로직(테스트 없는 비율·등급 계산), 색 값 직접 사용
- UTC 시각을 변환 없이 표시, 비밀 값이나 주소 하드코딩
