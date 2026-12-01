# 기여 가이드

## 브랜치 전략

- `main` — GitHub Pages에 배포되는 상태. 직접 push 금지, `develop`에서 연 릴리스 PR로만 병합.
- `develop` — 통합 브랜치. 기능 브랜치는 여기서 분기하고 여기로 스쿼시 머지.
- `feature/{짧은-설명}`, `fix/{짧은-설명}`(앞에 `{issue}-` 선택), `chore/…`, `docs/…`, `release/{version}`
- `claude/{짧은-설명}` — Claude Code 클라우드 세션이 쓰는 작업 브랜치

브랜치명, 커밋 메시지 형식, `main` 직접 push 금지는 Claude Code의 `guard-git` 훅이 검사합니다.

## 커밋 메시지 (Conventional Commits)

```
<type>(<scope>): <subject>
```

- `type`: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`
- `scope`: 영향받는 feature (예: `server`, `scrape`, `auth`). 선택.
- `subject`: 한국어 또는 소문자로 시작, 마침표 없이.

## PR

- base는 `develop`. PR 하나에 리뷰 가능한 단위 하나.
- 본문은 `.github/PULL_REQUEST_TEMPLATE.md` 형식, 관련 지라 키(KAN-*)를 적는다.
- `src/`를 바꿨다면 PR 전에 `react-reviewer` 서브에이전트(`.claude/agents/react-reviewer.md`)로 리뷰하고, 결과 블록을 본문 "리뷰" 절에 붙인다. 차단 0건일 때 PR을 연다.
- 머지 전 `npm run verify`(포맷 → 린트 → 테스트 → 빌드)가 통과해야 한다. CI는 릴리스 PR(`develop` → `main`)에서만 같은 순서로 검사한다.
- 기능 PR은 스쿼시 머지. `npm run verify`와 react-reviewer(차단 0건)를 통과하면 확인 없이 머지하고, 확정된 기획·예상도와 화면이 달라지면 머지 전에 사용자 확인을 받는다.
- 릴리스 PR(`develop` → `main`)은 사용자 확인 뒤 **머지 커밋**으로 머지한다. 스쿼시하면 `main`과 `develop`의 공통 조상이 끊겨 다음 릴리스 PR이 충돌한다.
- 리뷰 결과 블록은 react-reviewer가 돌려준 그대로 붙인다(요약하지 않는다).

## 배포

`docs/DEPLOY.md` 참고.
