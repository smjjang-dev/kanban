# TRD — 칸반 보드 웹앱

제품 요구사항은 [`prd.md`](prd.md) 참고. 여기서는 기술적 구현 방식과 향후
기술 전환 전략을 다룬다.

## 현재 아키텍처

빌드 도구·번들러·npm 의존성 없는 정적 3계층 구조:

```
js/board.js   — 순수 로직 (DOM/localStorage 비의존, node --test 단위테스트 대상)
js/storage.js — localStorage 영속화 (loadBoard/saveBoard)
js/app.js     — DOM 렌더링 + 이벤트 + 드래그앤드롭 오케스트레이션
```

- **모듈 시스템**: `import`/`export` 대신 UMD 즉시실행함수 패턴. `board.js`/
  `storage.js`는 브라우저에서 `window.BoardLogic`/`window.BoardStorage` 전역으로,
  `node --test`에서는 `require()`로 동일 코드를 그대로 가져와 검증한다. 별도
  export 문법을 테스트용으로 두지 않는다.
- **테스트**: `node --test` 내장 러너만 사용(`tests/board.test.js`, 11개 케이스).
  DOM/localStorage 의존 코드(`app.js`/`storage.js`)는 단위테스트 대상에서 제외하고
  브라우저 수동 검증으로 커버한다.
- **드래그앤드롭**: 네이티브 HTML5 Drag and Drop API(`draggable`, `dragstart`/
  `dragover`/`drop`)만 사용, CDN 라이브러리 없음.

## 설계 제약 (현재, 의도적)

- `<script type="module">` 미사용 → `index.html`을 `file://`로 직접 열어도 동작
  (브라우저가 모듈의 네트워크/CORS 로드를 차단하는 문제를 회피)
- 외부 CDN 라이브러리 미사용 → 오프라인/네트워크 무관하게 항상 동작
- 컬럼 3개 고정(`js/board.js`의 `COLUMNS` 배열과 `index.html`의 `data-column*`
  속성이 1:1 대응) → 컬럼 가변화는 향후 작업

## 비기능 요구사항

- 의존성 없는 정적 배포(GitHub Pages 등 어떤 정적 호스팅에도 그대로 올라감)
- 순수 함수(`board.js`)의 단위 테스트 커버리지를 향후 기능 추가 시에도 유지
- 모든 상태 변경은 `persist()` → `render()` 순서로 처리(부분 DOM 패치 금지) —
  상태/저장소/화면 불일치 방지

## 향후 기술 로드맵

- **Supabase 도입 시 어댑터 전략**: `board.js`의 순수 함수 인터페이스
  (`addCard`/`updateCard`/`deleteCard`/`moveCard`/`findCard`)는 그대로 유지하고,
  `storage.js`만 `localStorage` 호출을 Supabase API 호출(`supabase.from('kanban_cards')...`)
  로 교체하는 어댑터 패턴을 권장. 기존 11개 단위테스트 자산을 보존할 수 있다.
  (DB 스키마는 [`database-design.md`](database-design.md) 참고)
- **ES 모듈 전환 트레이드오프**: Supabase JS SDK를 ESM CDN(`https://esm.sh/@supabase/supabase-js@2`)
  으로 쓰려면 `<script type="module">`이 필요해지고, 이 시점부터는 `file://` 직접
  실행이 불가능해짐(HTTP(S) 서빙 필수) — `day03/todoapp`이 이미 같은 트레이드오프를
  겪고 전환한 선례가 있음
- **실시간 협업**: Supabase Realtime으로 다른 클라이언트의 변경을 구독해 `render()`
  재호출
- **모바일 지원**: 네이티브 HTML5 DnD는 터치 브라우저(특히 안드로이드)에서 동작하지
  않으므로, 모바일 지원 시 `https://esm.sh/sortablejs`로 전환 필요. 이때
  `Sortable.create(list, { handle: '.drag-handle', ... })`처럼 `handle` 옵션으로
  "핸들로만 드래그 시작"을 보장해야 카드 클릭(수정 폼 열기)과 드래그 시작이 충돌하지
  않는다 — `day03/todoapp`에서 동일 문제를 겪고 적용한 해결책
- **인증/RLS**: `day03/todoapp`의 이메일/비밀번호 + RLS 패턴, 가입 트리거를 동일하게
  재사용 가능
