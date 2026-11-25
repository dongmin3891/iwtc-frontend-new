# IWTC · 이상형 월드컵

두 후보 중 더 마음에 드는 쪽을 고르며 나만의 우승자를 정하는 서비스입니다. 이미지·영상 월드컵을 플레이하고, 내 선택을 다른 참가자들의 누적 순위와 비교할 수 있습니다.

**[서비스 열기](https://iwtc.ddongmy.com) · [프론트엔드 소스 보기](https://github.com/dongmin3891/iwtc-frontend-new/tree/refactor/full-project) · [실행 방법과 배포 문서](https://github.com/dongmin3891/iwtc-frontend-new/blob/refactor/full-project/README.md)**

초기 2인 팀에서 프론트엔드를 전담해 월드컵 탐색과 게임 진행 화면을 만들었습니다. 이후 운영 과정에서 로그인 상태 복구와 토큰 갱신 흐름을 개선하고, 실제 브라우저로 가입부터 로그아웃까지 검증했습니다.

## 인증과 검증

- **여러 요청이 동시에 401을 반환할 때** — 먼저 시작한 토큰 갱신의 Promise를 나머지 요청도 기다리도록 구현했습니다. 갱신 요청은 한 번만 보내고, 대기하던 요청은 새 access token으로 재시도합니다. [요청 처리 코드](https://github.com/dongmin3891/iwtc-frontend-new/blob/refactor/full-project/src/services/BaseService.ts)
- **새로고침 뒤에도 로그인 상태 복구** — access token은 메모리에, refresh token은 HttpOnly 쿠키에 보관합니다. 새로고침으로 메모리가 비면 쿠키를 이용해 access token을 다시 받습니다. [인증 상태 복구 코드](https://github.com/dongmin3891/iwtc-frontend-new/blob/refactor/full-project/src/providers/AuthProvider.tsx)
- **브라우저에서 발견한 로그인 오류** — Playwright로 로컬 프론트엔드·백엔드·H2·Redis를 연결해 테스트하던 중, 가입 직후 로그인이 500으로 실패하는 문제를 발견했습니다. JWT 쿠키 값의 직렬화 오류를 수정하고 가입 → 로그인 → 새로고침 후 인증 복구 → 로그아웃을 검증했습니다. [재현 과정과 검증 기록](https://ddongmy.com/log/iwtc-security-hardening-from-30-day-logs)
