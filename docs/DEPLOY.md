# 배포

관리자 웹은 GitHub Pages(`https://shot013.github.io/doo_kbo_admin/`)에서 제공한다.

## 흐름

1. 기능 PR은 `npm run verify`와 react-reviewer 검토를 거쳐 `develop`으로 스쿼시 머지한다. CI는 돌지 않고 배포되지 않는다.
2. 릴리스는 `develop`에서 바로 연 `develop` → `main` PR이다. 이 PR에서 CI가 돌고, 사용자 확인 뒤 **머지 커밋**으로 머지한다(스쿼시하면 `main`과 `develop`의 공통 조상이 끊긴다). `main`에 머지되면 `Deploy GitHub Pages` 워크플로가 검사(`npm run verify`)와 빌드를 다시 하고 배포한다.
3. 배포 뒤 Actions 실행 결과와 Pages 주소에서 로그인 화면이 열리는지 확인한다.

수동 재배포: Actions → Deploy GitHub Pages → Run workflow (branch `main`).

## 처음 한 번 하는 설정 (저장소 관리자)

- Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- Settings → Secrets and variables → Actions → Variables에 `VITE_API_BASE_URL` 추가(CloudFront HTTPS 주소, 예: `https://dxxxx.cloudfront.net`). 비밀 값이 아니라 빌드 결과에 그대로 들어간다.
- 서버 CORS가 `https://shot013.github.io`를 허용해야 한다(백엔드 KAN-40).
- Settings → Rules(또는 Branches)에서 `main`에 "CI(`verify`) 통과 필수"를 켠다. `develop`은 CI가 돌지 않으므로 켜지 않는다.
- Settings → General → "Automatically delete head branches"를 켠다(키트 동기화 워크플로는 브랜치를 매번 새로 만들어 영향이 없다).
- Settings → Code security → Dependabot security updates를 켠다.

## 되돌리기

문제가 있으면 `develop`에서 원인 커밋을 revert하는 PR을 머지한 뒤 릴리스 PR로 `main`에 올린다. 급하면 `main`에서 릴리스 머지 커밋을 revert해 먼저 배포하고, 같은 revert를 `develop`에도 넣는다(넣지 않으면 다음 릴리스에 되돌린 내용이 다시 나간다).
