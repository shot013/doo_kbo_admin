---
name: verify
description: Verify a code change in doo_kbo_admin by running the same checks as CI (format, lint, test, build). Use before committing or considering a change done, or when asked to verify/check the admin web builds correctly.
---

# 변경 검증

CI(`.github/workflows/ci.yaml`)와 같은 순서로 실행한다. 하나라도 실패하면 고친 뒤 실패한 것부터 다시 돌린다.

```
npm run format:check   # 실패하면 npm run format 후 재실행
npm run lint           # 경고도 실패로 취급한다 (--max-warnings 0)
npm run test
npm run build          # tsc 타입 체크 포함
```

- 범위를 좁혀 반복할 때는 `npx vitest run <path> -t "<name>"`를 쓰고, 끝내기 전에 전체를 다시 돌린다.
- 화면이 바뀌는 변경은 `VITE_USE_MOCK=true npm run dev`로 띄워 브라우저에서 확인한다.
