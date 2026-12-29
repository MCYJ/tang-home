# 우리 집 산책

[게임 열기](https://mcyj.github.io/tang-home/)

Three.js로 만든 실내 탐색 게임입니다. 눈높이에서 시작하며 오른쪽 위의 눈 아이콘으로 캐릭터 시점과 전환할 수 있습니다.

| 조작 | PC | 모바일 |
| --- | --- | --- |
| 이동 | WASD 또는 방향키, Shift로 달리기 | 화면 왼쪽을 드래그 |
| 둘러보기 | 마우스 드래그 또는 IJKL | 화면 오른쪽을 드래그 |
| 문·서랍 여닫기, 커튼 걷고 치기 | E 또는 클릭 | 대상이나 안내 버튼을 탭 |
| 다음 대상 | Q | 다음 대상 버튼 |
| 시점 전환 · 회전 · 전체 지도 | V · R · M | 눈 · 회전 · 지도 버튼 |

## 개발 및 배포

- `npm ci` 후 `npm run dev`로 로컬 서버를 시작합니다.
- `npm test`로 이동, 충돌, 문과 수납칸의 동작을 검사합니다.
- 개발 서버가 5173 포트에서 실행 중일 때 `node qa-interior.mjs`로 1인칭 이동, 냉장고, 문과 커튼 통과, 두 손가락 조작을 확인합니다. Chrome이 필요합니다.
- `npm run build`는 브라우저에서 직접 열 수 있는 `dist/index.html`을 만듭니다.
- `npm run pages`로 테스트와 빌드를 실행한 뒤 변경된 소스와 `docs/index.html`을 함께 main 브랜치에 푸시하면 GitHub Pages가 갱신됩니다.

[Three.js 라이선스](docs/three-license.txt)
