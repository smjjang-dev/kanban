# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

빌드 도구·서버·외부 의존성 없는 순수 HTML/CSS/JS 칸반 보드. 컬럼은 `할 일` /
`진행 중` / `완료` 3개로 고정이며, 카드 추가/수정/삭제와 컬럼 간 드래그앤드롭 이동을
지원한다. 상태는 `localStorage`에 저장해 새로고침해도 유지된다. `<script type="module">`
없이 평범한 `<script>` 태그만 쓰므로 `file://`로 직접 열어도 그대로 동작한다.

## 실행 방법

`index.html`을 브라우저로 바로 열면 된다(더블클릭 또는 `file://` 경로). 정적 서버로
띄워도 동일하게 동작한다:

```bash
python3 -m http.server 8000
# http://localhost:8000 접속
```

## 테스트

```bash
npm test
# 또는
node --test
```

`tests/board.test.js`만 존재하며 `js/board.js`의 순수 함수를 검증한다. `js/app.js`/
`js/storage.js`는 DOM·`localStorage` 의존이라 단위테스트 대상에서 제외하고 브라우저
수동 검증으로 커버한다.

## 파일 구조

- `index.html` — 3개 컬럼(`data-column="todo|inprogress|done"`) 마크업. 각 컬럼은
  `card-list`(카드/폼이 렌더링되는 컨테이너)와 `+ 카드 추가` 버튼을 가진다.
- `css/style.css` — 보드/컬럼/카드/폼 스타일. 드래그 중인 카드는 `.dragging`(반투명),
  드롭 대상 컬럼은 `.drag-over`(배경색 강조) 클래스로 표시.
- `js/board.js` — DOM/`localStorage` 비의존 순수 함수만 모은 모듈(단위테스트 대상).
  UMD 스타일 즉시실행함수로 작성되어 브라우저에서는 `window.BoardLogic`으로,
  `node --test`에서는 `require('../js/board.js')`로 동일 코드를 그대로 쓴다(테스트를
  위해 별도 export 문법을 두지 않음).
  - `COLUMNS`, `COLUMN_LABELS`
  - `createBoard()` — `{ todo: [], inprogress: [], done: [] }`
  - `createCard(title, description, id?)` — id 생략 시 `crypto.randomUUID()`(없으면
    `Date.now()` 기반 폴백)
  - `isValidColumn(columnId)`, `isValidTitle(title)`
  - `addCard`/`updateCard`/`deleteCard`/`findCard` — 모두 새 board 객체를 반환하는
    불변 연산(원본 `board`를 변경하지 않음)
  - `moveCard(board, cardId, fromColumnId, toColumnId, toIndex)` — 같은 컬럼 내 순서
    변경과 컬럼 간 이동을 모두 처리. `toIndex`가 범위를 벗어나면 끝으로 보정(clamp).
    존재하지 않는 `cardId`면 입력 `board`를 그대로 반환.
- `js/storage.js` — `window.BoardStorage`로 `loadBoard(defaultBoard)`/`saveBoard(board)`
  제공. `STORAGE_KEY = 'kanban-board-v1'`. JSON 파싱 실패 시 `defaultBoard`로 폴백.
  `board.js`와 마찬가지로 모듈 시스템 없이 전역에 등록한다.
- `js/app.js` — DOM 렌더링 + 이벤트 오케스트레이션. 즉시실행함수 하나로 구성되며
  모듈 스코프의 `board`(현재 상태)와 `ui = { adding, editing }`(어느 컬럼에 추가
  폼이, 어느 카드에 수정 폼이 열려 있는지)를 들고 있다.
  - `render()`가 매 변경 후 호출되어 전체 보드를 다시 그린다(부분 패치 없음 — 상태가
    바뀌면 항상 `persist()` 후 `render()` 한 쌍으로 처리).
  - 카드 추가/수정은 같은 `createCardForm()`이 만든 폼을 공유한다(`card` 인자가
    있으면 수정 모드 + 삭제 버튼 노출, 없으면 추가 모드).
  - 드래그앤드롭은 네이티브 HTML5 Drag and Drop API만 사용한다(CDN 라이브러리 없음).
    카드의 `dragstart`에서 `{ cardId, fromColumn }`을 `dataTransfer`에 JSON으로 담고,
    컬럼의 `card-list`가 `dragover`(드롭 허용 + `.drag-over` 표시)/`drop`(
    `getDragAfterElement()`로 마우스 y좌표 기준 삽입 위치 계산 → `moveCard()` 호출)을
    처리한다.
- `tests/board.test.js` — `node:test` + `node:assert/strict`, CommonJS(`require`)로
  `js/board.js`를 가져와 검증.
- `package.json` — `{ "scripts": { "test": "node --test" } }`만 있는 최소 구성.

## 기획 문서

`docs/`에 현재 구현 상태 + 향후 로드맵을 함께 담은 기획 문서 7종이 있다(상호
참조되어 있으니 순서대로 읽으면 맥락이 이어진다):

- [`docs/prd.md`](docs/prd.md) — 제품 요구사항: 현재 범위/비목표, 향후 로드맵
- [`docs/trd.md`](docs/trd.md) — 기술 요구사항: 현재 아키텍처, Supabase 도입 시
  어댑터 전략 등 향후 기술 로드맵
- [`docs/user-flow.md`](docs/user-flow.md) — 사용자 플로우(현재 + 향후 인증/멀티보드)
- [`docs/database-design.md`](docs/database-design.md) — 현재 localStorage 데이터
  모델 + 향후 Supabase 스키마 설계
- [`docs/design-system.md`](docs/design-system.md) — `css/style.css`에서 추출한
  색상/타이포그래피/spacing 토큰 + 향후 확장 방향
- [`docs/tasks.md`](docs/tasks.md) — 완료 작업 체크리스트 + 향후 백로그
- [`docs/test-cases.md`](docs/test-cases.md) — 수동 QA 체크리스트(일부 항목은
  Playwright로 검증 완료 표시됨)

## 주의사항

- `js/board.js`/`js/storage.js`는 의도적으로 `import`/`export` 없이 UMD 즉시실행함수
  패턴을 쓴다 — `<script type="module">`로 바꾸면 `file://`로 직접 열었을 때 더 이상
  동작하지 않으므로(브라우저가 모듈의 네트워크 로드를 차단) 이 패턴을 유지할 것.
- `js/app.js`의 변경 핸들러(`addCard`/`updateCard`/`deleteCard`/`moveCard` 호출 직후)는
  항상 `persist()` → `render()` 순서로 호출한다 — 상태와 `localStorage`, 화면이
  어긋나지 않도록 부분 DOM 패치를 추가하지 말 것.
- 드래그앤드롭에 외부 라이브러리(SortableJS 등)를 추가하지 말 것 — 이 프로젝트는
  의도적으로 의존성 없는 네이티브 HTML5 DnD만 사용한다(`day03/todoapp`과 다른 점).
- 컬럼은 `todo`/`inprogress`/`done` 3개로 고정이며 `js/board.js`의 `COLUMNS`
  배열과 `index.html`의 `data-column`/`data-column-list`/`data-add`/`data-count`
  속성이 서로 일치해야 한다 — 컬럼을 추가/변경할 때 양쪽을 함께 수정할 것.
