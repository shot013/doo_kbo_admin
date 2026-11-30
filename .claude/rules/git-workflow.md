# Git 워크플로 규칙

- 커밋/push/PR은 사용자가 요청했을 때만 하고, PR은 `develop` 기준으로 스쿼시 머지한다.
- 커밋 scope는 변경한 feature 디렉터리명(`src/features/{name}`)으로 한다. 그 밖의 변경은 영향받는 영역을 짧은 kebab-case로 쓴다.
- PR 본문은 `.github/PULL_REQUEST_TEMPLATE.md` 형식으로 쓰고, 지라 키를 적는다.
