# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

빌드 도구·서버 없는 칸반 보드 + Supabase(Auth + Postgres) 기반 이메일/비밀번호
멀티유저 인증. 컬럼은 `할 일` / `진행 중` / `완료` 3개로 고정이며, 카드 추가/수정/
삭제와 컬럼 간 드래그앤드롭 이동을 지원한다. 사용자별 보드는 RLS로 격리된다.
Supabase JS SDK도 ESM이 아닌 **UMD CDN 빌드**를 평범한 `<script>` 태그로 로드해
`<script type="module">` 없이 `index.html`/`login.html`/`signup.html`을 `file://`로
직접 열어도 로그인 화면까지는 동작한다(실제 데이터 조회는 인터넷 연결 필요).

## 실행 방법

`index.html`을 브라우저로 바로 열면 된다(더블클릭 또는 `file://` 경로, 인터넷
연결 필요). 정적 서버로 띄워도 동일하게 동작한다:

```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```

로그인 세션이 없으면 `js/auth.js`의 `requireSession()`이 자동으로 `login.html`로
리다이렉트한다.

## 테스트

```bash
npm test
# 또는
node --test
```

`tests/board.test.js`만 존재하며 `js/board.js`의 순수 함수를 검증한다.
`js/app.js`/`js/auth.js`/`js/boardApi.js`/`js/supabaseClient.js`는 DOM·네트워크
(Supabase) 의존이라 단위테스트 대상에서 제외하고 브라우저 수동 검증으로 커버한다.

## 파일 구조

- `index.html` — 3개 컬럼(`data-column="todo|inprogress|done"`) 마크업 + 헤더
  인사말(`#greeting`)/로그아웃 버튼(`#logout-btn`). 각 컬럼은 `card-list`(카드/폼이
  렌더링되는 컨테이너)와 `+ 카드 추가` 버튼을 가진다.
- `login.html` / `signup.html` — 이메일/비밀번호 로그인·회원가입 정적 페이지.
  `redirectIfAuthed()`로 이미 로그인 상태면 `index.html`로 보낸다.
- `css/style.css` — 보드/컬럼/카드/폼 + 인증 폼(`.auth-app`/`.auth-form`/
  `.error-message`/`.success-message`) + 헤더 인사말/로그아웃 스타일.
- `js/board.js` — DOM/네트워크 비의존 순수 함수만 모은 모듈(단위테스트 대상,
  v1과 동일, 변경 없음). UMD 스타일 즉시실행함수로 작성되어 브라우저에서는
  `window.BoardLogic`으로, `node --test`에서는 `require('../js/board.js')`로
  동일 코드를 그대로 쓴다.
  - `COLUMNS`, `COLUMN_LABELS`
  - `createBoard()` — `{ todo: [], inprogress: [], done: [] }`
  - `createCard(title, description, id?)`, `isValidColumn`, `isValidTitle`
  - `addCard`/`updateCard`/`deleteCard`/`findCard` — 모두 새 board 객체를 반환하는
    불변 연산
  - `moveCard(board, cardId, fromColumnId, toColumnId, toIndex)` — 같은 컬럼 내 순서
    변경과 컬럼 간 이동을 모두 처리, `toIndex` clamp, 존재하지 않는 `cardId`면
    입력 `board`를 그대로 반환.
- `js/config.js` — `window.KanbanConfig = { SUPABASE_URL, SUPABASE_ANON_KEY }`.
  anon key는 RLS로 보호되는 공개 가능한 값이라 커밋해도 안전(`day03/todoapp`의
  `config.js`와 같은 근거). `day03/todoapp`과 동일한 Supabase 프로젝트를 재사용한다.
- `js/supabaseClient.js` — CDN UMD가 제공하는 전역 `supabase.createClient(...)`로
  만든 클라이언트 인스턴스를 `window.KanbanSupabase`에 등록(전역 `supabase`
  네임스페이스와 이름이 겹치지 않게 구분).
- `js/auth.js` — `window.KanbanAuth`: `signUp({email,password,nickname})`/
  `signIn({email,password})`/`signOut()`/`getSession()`/`requireSession()`(세션
  없으면 `login.html`로 리다이렉트 후 `null` 반환)/`redirectIfAuthed()`(세션
  있으면 `index.html`로 리다이렉트).
- `js/boardApi.js` — `window.BoardApi`: `kanban_profiles`/`kanban_boards`/
  `kanban_cards`에 대한 Supabase CRUD 어댑터. `board.js`의 카드 모양
  (`{id, title, description, createdAt}`)으로 row를 매핑한다.
  - `fetchProfile(userId)` — 닉네임 조회
  - `fetchBoard(userId)` — 사용자의 보드 id + 카드를 `column_id`/`position` 순으로
    불러와 `{todo:[],inprogress:[],done:[]}`로 그룹핑
  - `insertCard(boardId, userId, columnId, {title,description,position})` — insert 후
    생성된 row(서버 발급 id 포함) 반환
  - `updateCardRemote(cardId, updates)` / `deleteCardRemote(cardId)`
  - `updatePositions(columnId, cards)` — `moveCard()` 이후의 컬럼 카드 배열을
    받아 `position`(과 컬럼 이동 시 `column_id`)을 일괄 update
- `js/app.js` — DOM 렌더링 + 이벤트 + 인증 가드 오케스트레이션. 즉시실행함수
  하나로 구성되며 모듈 스코프의 `board`/`boardId`/`userId`(현재 상태)와
  `ui = { adding, editing }`를 들고 있다.
  - `init()`이 `KanbanAuth.requireSession()` → 프로필/보드 로드 → `render()` 순서로
    시작. 세션이 없으면 그대로 종료(리다이렉트는 `requireSession()`이 처리).
  - 카드 CRUD/이동 핸들러는 모두 `await BoardApi.xxx() → board.js로 로컬 반영 →
    render()` 순서. 부분 DOM 패치 없음(전체 보드 재렌더링). 원격 호출 실패 시
    `BoardApi.fetchBoard()`로 서버 상태를 다시 불러와 재동기화.
  - 카드 추가/수정은 같은 `createCardForm()`이 만든 폼을 공유(`card` 인자 유무로
    추가/수정 모드 구분).
  - 드래그앤드롭은 네이티브 HTML5 Drag and Drop API만 사용(v1과 동일, CDN
    라이브러리 없음). `drop` 핸들러가 로컬 `moveCard()` 적용 → 즉시 `render()` →
    영향받은 컬럼(들)의 `updatePositions()` 호출.
  - 로그아웃 버튼 클릭 시 `KanbanAuth.signOut()` → `login.html` 이동.
- `tests/board.test.js` — `node:test` + `node:assert/strict`로 `js/board.js` 검증
  (11개 케이스, 무변경).
- `package.json` — `{ "scripts": { "test": "node --test" } }`.

## Supabase 백엔드

- 프로젝트: `day03/todoapp`과 동일한 `mkwodsholwmsgazddrqp.supabase.co`를
  재사용(`kanban_` 접두어로 `todo_` 테이블과 공존, 같은 `auth.users` 공유).
- 테이블: `kanban_profiles`(닉네임)/`kanban_boards`(사용자당 1건, 가입 트리거가
  자동 생성)/`kanban_cards`. 전부 RLS로 `auth.uid()` 소유자만 접근 가능.
- 가입 트리거 `handle_new_kanban_user()`가 `kanban_profiles`+`kanban_boards`를
  동시에 생성(`security definer`로 RLS 우회). 전체 SQL은
  [`docs/database-design.md`](docs/database-design.md) 참고.

## 기획 문서

`docs/`에 현재 구현 상태 + 향후 로드맵을 함께 담은 기획 문서 7종이 있다(상호
참조되어 있으니 순서대로 읽으면 맥락이 이어진다):

- [`docs/prd.md`](docs/prd.md) — 제품 요구사항: 현재 범위/비목표, 향후 로드맵
- [`docs/trd.md`](docs/trd.md) — 기술 요구사항: 현재 아키텍처(UMD CDN으로 Supabase
  도입), "storage.js만 교체" 가정과 실제 구현(동작별 CRUD)의 차이, 향후 기술 로드맵
- [`docs/user-flow.md`](docs/user-flow.md) — 사용자 플로우(로그인 가드/리다이렉트 포함)
- [`docs/database-design.md`](docs/database-design.md) — 적용된 Supabase 스키마
  (`kanban_profiles`/`kanban_boards`/`kanban_cards`) + RLS + 가입 트리거
- [`docs/design-system.md`](docs/design-system.md) — `css/style.css`에서 추출한
  색상/타이포그래피/spacing 토큰 + 향후 확장 방향
- [`docs/tasks.md`](docs/tasks.md) — 완료 작업 체크리스트 + 향후 백로그
- [`docs/test-cases.md`](docs/test-cases.md) — 수동 QA 체크리스트

## 작업 기록(WORKFLOW)

[`WORKFLOW.md`](WORKFLOW.md)에 이 프로젝트에서 사용자가 작성한 프롬프트 원문과,
그에 대응해 수행한 작업 요약을 시간순으로 기록한다(`day03/todoapp`과 동일한
패턴). **사용자 요청을 하나 처리할 때마다(코드/문서 변경이 있는 작업 단위로)
`WORKFLOW.md`에 새 섹션을 추가할 것.** 프롬프트는 원문을 그대로(인용구로) 적고,
작업 내용은 불릿으로 요약한다. 개인정보·키·비밀번호·접속 URL 등 공개되면 안 되는
정보는 리터럴 값을 적지 말고 마스킹해서 지칭만 한다(예: "Supabase 프로젝트 URL",
"anon key").

## 주의사항

- Supabase JS SDK는 ESM CDN(`esm.sh`) 대신 **UMD CDN 빌드**
  (`https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`)를 평범한 `<script>`
  태그로 로드한다 — `<script type="module">`로 바꾸면 `file://`로 직접 열었을 때
  더 이상 동작하지 않으므로(브라우저가 모듈의 네트워크 로드를 차단) 이 패턴을
  유지할 것. `js/board.js`/`js/config.js`/`js/supabaseClient.js`/`js/auth.js`/
  `js/boardApi.js` 전부 동일한 UMD 즉시실행함수 패턴.
- `js/app.js`의 변경 핸들러는 항상 `원격 CRUD await → board.js로 로컬 반영 →
  render()` 순서로 호출한다 — 부분 DOM 패치를 추가하지 말 것. 원격 호출 실패
  시에는 alert 후 `BoardApi.fetchBoard()`로 재동기화한다.
- 드래그앤드롭에 외부 라이브러리(SortableJS 등)를 추가하지 말 것 — 의도적으로
  의존성 없는 네이티브 HTML5 DnD만 사용한다(`day03/todoapp`과 다른 점).
- 컬럼은 `todo`/`inprogress`/`done` 3개로 고정이며 `js/board.js`의 `COLUMNS`
  배열, `index.html`의 `data-column*` 속성, `kanban_cards.column_id`의 `check`
  제약이 모두 일치해야 한다 — 컬럼을 추가/변경할 때 셋 다 함께 수정할 것.
- `js/config.js`의 anon key를 새 값으로 바꾸지 말 것 — `day03/todoapp`과 같은
  Supabase 프로젝트를 가리켜야 같은 `auth.users`/RLS 설정이 적용된다.
