# 우리 집 산책

[게임 열기](https://mcyj.github.io/tang-home/)

Three.js로 만든 실내 탐색 게임입니다. 화면을 드래그하거나 방향키와 WASD로 이동합니다.
가까운 문과 수납칸을 누르거나 E키로 여닫고, Q키로 조작할 대상을 바꿉니다.
R키로 시점을 돌리고 M키로 집 전체를 볼 수 있습니다.

## 개발 및 배포

- `npm ci` 후 `npm run dev`로 로컬 서버를 시작합니다.
- `npm test`로 이동, 충돌, 문과 수납칸의 동작을 검사합니다.
- `npm run build`는 브라우저에서 직접 열 수 있는 `dist/index.html`을 만듭니다.
- `npm run pages`로 테스트와 빌드를 실행한 뒤 변경된 소스와 `docs/index.html`을 함께 main 브랜치에 푸시하면 GitHub Pages가 갱신됩니다.

[Three.js 라이선스](docs/three-license.txt)
