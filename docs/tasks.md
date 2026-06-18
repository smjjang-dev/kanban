# Tasks — 칸반 보드 웹앱

## 완료된 작업 (이번 세션)

- [x] `js/board.js` — 카드 CRUD/이동 순수 로직 (UMD 패턴, 단위테스트 가능)
- [x] `js/storage.js` — `localStorage` 영속화
- [x] `index.html` / `css/style.css` — 3컬럼 보드 마크업/스타일
- [x] `js/app.js` — DOM 렌더링 + 네이티브 HTML5 Drag and Drop
- [x] `tests/board.test.js` — 단위테스트 11개 작성 및 통과 확인 (`npm test`)
- [x] `plan.md` / `CLAUDE.md` — 설계 결정/아키텍처 문서화
- [x] Playwright(Chromium)로 브라우저 수동 검증: 카드 추가/수정/삭제, 드래그앤드롭
  이동, 새로고침 후 영속, 콘솔 에러 없음 ([`test-cases.md`](test-cases.md) 참고)
- [x] 기획 문서 7종(`docs/prd.md`/`trd.md`/`user-flow.md`/`database-design.md`/
  `design-system.md`/`tasks.md`/`test-cases.md`) 작성

## 향후 백로그

[`prd.md`](prd.md) 로드맵 항목을 작업 단위로 분해. 우선순위는 미정(필요 시 재배치).

| 작업 | 관련 문서 |
|---|---|
| Supabase 프로젝트 생성 + `kanban_boards`/`kanban_cards` 테이블/RLS 적용 | [`database-design.md`](database-design.md) |
| `js/storage.js`를 Supabase 어댑터로 교체(`board.js` 인터페이스 유지) | [`trd.md`](trd.md) |
| 이메일/비밀번호 인증 + 로그인/회원가입 화면 (`day03/todoapp` 패턴 재사용) | [`user-flow.md`](user-flow.md), [`trd.md`](trd.md) |
| 멀티보드 (보드 생성/선택/삭제 화면) | [`prd.md`](prd.md), [`database-design.md`](database-design.md) |
| 컬럼 커스터마이징 (추가/삭제/이름변경) — `kanban_columns` 테이블 도입 | [`database-design.md`](database-design.md) 향후 확장 절 |
| 카드 속성 확장 (라벨/우선순위/마감일) | [`prd.md`](prd.md) |
| 모바일 터치 드래그 지원 — SortableJS 전환 | [`trd.md`](trd.md) |
| 실시간 협업 — Supabase Realtime 구독 | [`trd.md`](trd.md), [`database-design.md`](database-design.md) |
| 디자인 토큰화(CSS 커스텀 프로퍼티) + 다크모드 | [`design-system.md`](design-system.md) |
| PWA화(manifest + service worker, `day03/todoapp` 사례 참고) | [`prd.md`](prd.md) |
