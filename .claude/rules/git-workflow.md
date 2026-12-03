# Git 워크플로 규칙

- 기능 PR은 `develop`으로 열고 스쿼시 머지한다. `npm run verify`와 react-reviewer(차단 0건)를 통과하면 사용자 확인 없이 머지하되, 확정된 기획·예상도와 화면이 달라지면 머지 전에 확인받는다.
- 릴리스 PR(`develop` → `main`)은 사용자 확인 뒤 머지 커밋으로 머지한다. 스쿼시하면 두 브랜치의 공통 조상이 끊겨 다음 릴리스가 충돌한다.
- react-reviewer가 돌려준 결과 블록은 고치지 않고 그대로 PR 본문 "리뷰" 절에 붙인다.
- 커밋 scope는 변경한 feature 디렉터리명(`src/features/{name}`)으로 한다. 그 밖의 변경은 영향받는 영역을 짧은 kebab-case로 쓴다.
- PR 본문은 `.github/PULL_REQUEST_TEMPLATE.md` 형식으로 쓰고, 지라 키를 적는다.
