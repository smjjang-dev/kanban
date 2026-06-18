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

## 완료된 작업 (v2 — Supabase 인증, 2026-06-18)

- [x] 기존 `day03/todoapp` Supabase 프로젝트(`mkwodsholwmsgazddrqp.supabase.co`)에
  `kanban_profiles`/`kanban_boards`/`kanban_cards` 테이블 + RLS + 가입 트리거
  적용(`database-design.md`)
- [x] `js/storage.js`(localStorage) 제거, `js/boardApi.js`로 교체(동작별
  Supabase CRUD, `board.js` 인터페이스는 그대로 유지)
- [x] `js/config.js`/`js/supabaseClient.js`/`js/auth.js` — UMD CDN 빌드로
  Supabase JS SDK 로드(ESM 미사용, `file://` 호환 유지)
- [x] `login.html`/`signup.html` 신규 작성, `index.html`에 `requireSession()`
  가드 + 헤더 인사말/로그아웃 버튼 추가
- [x] `js/app.js`를 비동기 Supabase 데이터 흐름으로 수정(추가/수정/삭제/이동
  모두 원격 CRUD 후 로컬 반영)
- [x] `npm test` 11개 단위테스트 그대로 통과 확인(`board.js` 무변경)

## 향후 백로그

[`prd.md`](prd.md) 로드맵 항목을 작업 단위로 분해. 우선순위는 미정(필요 시 재배치).

| 작업 | 관련 문서 |
|---|---|
| OAuth 소셜 로그인(Google/GitHub) | [`trd.md`](trd.md) |
| 멀티보드 (보드 생성/선택/삭제 화면) | [`prd.md`](prd.md), [`database-design.md`](database-design.md) |
| 컬럼 커스터마이징 (추가/삭제/이름변경) — `kanban_columns` 테이블 도입 | [`database-design.md`](database-design.md) 향후 확장 절 |
| 카드 속성 확장 (라벨/우선순위/마감일) | [`prd.md`](prd.md) |
| 모바일 터치 드래그 지원 — SortableJS 전환 | [`trd.md`](trd.md) |
| 실시간 협업 — Supabase Realtime 구독 | [`trd.md`](trd.md), [`database-design.md`](database-design.md) |
| 디자인 토큰화(CSS 커스텀 프로퍼티) + 다크모드 | [`design-system.md`](design-system.md) |
| PWA화(manifest + service worker, `day03/todoapp` 사례 참고) | [`prd.md`](prd.md) |
