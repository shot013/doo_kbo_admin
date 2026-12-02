# 배포

관리자 웹은 GitHub Pages(`https://shot013.github.io/doo_kbo_admin/`)에서 제공한다.

## 흐름

1. 기능 PR은 `npm run verify`와 react-reviewer 검토를 거쳐 `develop`으로 스쿼시 머지한다. CI는 돌지 않고 배포되지 않는다.
2. 릴리스 PR(`develop` → `main`)에서 CI가 돈다.
3. 릴리스는 `develop` → `main` PR. `main`에 머지되면 `Deploy GitHub Pages` 워크플로가 빌드하고 배포한다.
4. 배포 뒤 Actions 실행 결과와 Pages 주소에서 로그인 화면이 열리는지 확인한다.

수동 재배포: Actions → Deploy GitHub Pages → Run workflow (branch `main`).

## 처음 한 번 하는 설정 (저장소 관리자)

- Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- Settings → Secrets and variables → Actions → Variables에 `VITE_API_BASE_URL` 추가(CloudFront HTTPS 주소, 예: `https://dxxxx.cloudfront.net`). 비밀 값이 아니라 빌드 결과에 그대로 들어간다.
- 서버 CORS가 `https://shot013.github.io`를 허용해야 한다(백엔드 KAN-40).

## 되돌리기

문제가 있으면 `main`에서 해당 머지 커밋을 revert하는 PR을 머지하면 이전 화면으로 다시 배포된다.
