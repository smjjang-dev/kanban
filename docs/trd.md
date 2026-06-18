# TRD — 칸반 보드 웹앱

제품 요구사항은 [`prd.md`](prd.md) 참고. 여기서는 기술적 구현 방식과 향후
기술 전환 전략을 다룬다.

## 현재 아키텍처

```
js/board.js          — 순수 로직 (DOM/Supabase 비의존, node --test 단위테스트 대상)
js/config.js         — Supabase URL/anon key (window.KanbanConfig)
js/supabaseClient.js — CDN UMD 빌드로 만든 클라이언트 인스턴스 (window.KanbanSupabase)
js/auth.js           — 이메일/비밀번호 인증 + 세션 가드 (window.KanbanAuth)
js/boardApi.js       — kanban_boards/kanban_cards CRUD 어댑터 (window.BoardApi)
js/app.js            — DOM 렌더링 + 이벤트 + 드래그앤드롭 + 인증 가드 오케스트레이션
```

- **모듈 시스템**: 전부 UMD 즉시실행함수 패턴 유지. Supabase JS SDK도 ESM이
  아닌 UMD CDN 빌드(`https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`)를
  평범한 `<script>` 태그로 로드해 전역 `supabase.createClient`를 쓴다 — 이
  덕분에 `<script type="module">`을 도입하지 않고도 인증을 붙일 수 있었다
  (`day03/todoapp`은 ESM으로 전환하며 `file://` 실행을 포기한 것과 대조).
- **테스트**: `node --test`(`tests/board.test.js`, 11개 케이스)는 `board.js`만
  검증. `auth.js`/`boardApi.js`/`app.js`는 네트워크(Supabase)·DOM 의존이라
  단위테스트 대상에서 제외하고 브라우저 수동 검증으로 커버한다.
- **드래그앤드롭**: 네이티브 HTML5 Drag and Drop API만 사용, CDN 라이브러리 없음
  (Supabase SDK 자체는 CDN 의존이지만 DnD와는 무관).

## 설계 제약 (현재, 의도적)

- `<script type="module">` 미사용 → `index.html`/`login.html`/`signup.html`을
  `file://`로 직접 열어도 로그인 화면까지는 동작(UMD `<script src>`는 모듈이
  아니라 CORS 제약을 받지 않음). 단, Supabase API 호출 자체는 인터넷 연결이
  필요하므로 완전한 오프라인 동작은 아님(로컬 전용이던 v1과의 차이).
- 컬럼 3개 고정(`js/board.js`의 `COLUMNS` 배열, `index.html`의 `data-column*`
  속성, `kanban_cards.column_id`의 `check` 제약이 모두 1:1 대응) → 컬럼
  가변화는 향후 작업
- `board.js`의 순수 함수 인터페이스(`addCard`/`updateCard`/`deleteCard`/
  `moveCard`/`findCard`)는 그대로 유지하고 `boardApi.js`가 Supabase 호출 +
  반환 row를 board.js 카드 모양으로 매핑하는 어댑터 역할만 한다.

## 비기능 요구사항

- 순수 함수(`board.js`)의 단위 테스트 커버리지를 향후 기능 추가 시에도 유지
- 모든 상태 변경은 `원격 CRUD await → render()` 순서로 처리(부분 DOM 패치
  금지, 원격 호출 실패 시 `boardApi.fetchBoard()`로 서버 상태 재동기화)
- RLS로 사용자별 데이터 격리(애플리케이션 코드의 버그가 있어도 DB 레벨에서
  최종 방어선 역할)

## 구현 노트 — "storage.js만 교체" 가정과 실제 차이

이전 버전 로드맵에는 "`storage.js`만 Supabase 호출로 교체"라고 적혀 있었으나,
실제로는 보드 전체를 한 번에 덮어쓰는 `saveBoard(board)` 방식이 비효율적이고
(매번 전체 행 삭제+재삽입) id/생성시각을 잃기 때문에, `day03/todoapp`의
`app.js`처럼 **동작별 CRUD 호출**(insert/update/delete/일괄 position update)
방식으로 구현했다(`js/boardApi.js`). `board.js`의 순수 함수는 로컬 캐시
갱신용으로 그대로 재사용한다.

## 향후 기술 로드맵

- **실시간 협업**: Supabase Realtime으로 다른 클라이언트의 변경을 구독해 `render()`
  재호출
- **모바일 지원**: 네이티브 HTML5 DnD는 터치 브라우저(특히 안드로이드)에서 동작하지
  않으므로, 모바일 지원 시 `https://esm.sh/sortablejs`로 전환 필요(이 시점부터는
  ESM이 필요해져 `file://` 호환을 포기해야 함). 이때
  `Sortable.create(list, { handle: '.drag-handle', ... })`처럼 `handle` 옵션으로
  "핸들로만 드래그 시작"을 보장해야 카드 클릭(수정 폼 열기)과 드래그 시작이 충돌하지
  않는다 — `day03/todoapp`에서 동일 문제를 겪고 적용한 해결책
- **OAuth 소셜 로그인**: `day03/todoapp`의 `signInWithOAuth` 패턴 재사용 가능(이번
  범위에서는 제외)
- **멀티보드**: `kanban_boards`가 이미 `user_id` 1건당 여러 row를 가질 수 있는
  구조이므로, 보드 생성/선택 UI만 추가하면 됨(현재는 가입 트리거가 만든 기본
  보드 1개만 사용)
