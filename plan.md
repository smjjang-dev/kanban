# 칸반 보드 웹앱 (vanilla HTML/CSS/JS)

## Context

`day03/kanban`은 빈 디렉토리에서 새로 시작하는 연습 프로젝트. `day03/todoapp`과 달리
백엔드/인증 없이, 빌드 도구 없는 순수 HTML/CSS/JS로 칸반 보드를 구현한다. 파일은
역할별로 분리한다(마크업/스타일/로직/저장/렌더링).

## 핵심 설계 결정

- **컬럼 3개 고정**: `todo`(할 일) / `inprogress`(진행 중) / `done`(완료). 컬럼 추가·삭제
  기능은 범위 밖.
- **순수 로직과 DOM 분리**: `js/board.js`는 카드 CRUD/이동을 다루는 순수 함수만 담아
  `node --test`로 단위테스트한다(Supabase 의존이 없으므로 todoapp의 `todoLogic.js`보다
  테스트 범위를 넓게 잡을 수 있음 — `moveCard`까지 포함).
- **모듈 시스템**: ES 모듈(`import`/`export`) 대신 UMD 스타일 즉시실행함수로
  `js/board.js`를 작성해 `file://`로 직접 열어도 동작하고(`<script>` 평범한 전역 등록),
  동시에 `node --test`에서 `require()`로 그대로 가져와 테스트할 수 있게 한다. `index.html`
  은 `<script type="module">`이 필요 없다.
- **영속화**: `localStorage`에 보드 상태를 저장(`js/storage.js`). 새로고침해도 카드가
  유지되도록 — 칸반 보드 연습 앱에서 흔히 기대되는 기본 동작.
- **드래그앤드롭**: 네이티브 HTML5 Drag and Drop API(`draggable`, `dragstart`/
  `dragover`/`drop`)를 사용한다. todoapp에서는 안드로이드 터치 이슈로 SortableJS로
  교체했지만, 이 프로젝트는 CDN 의존성 없는 순수 데스크톱 브라우저 데모가 목표라
  네이티브 API로 충분 — CDN 라이브러리를 추가하지 않는다.
- **카드 추가/수정**: 각 컬럼 하단에 "+ 카드 추가" 버튼 → 인라인 폼(제목+설명).
  카드 클릭 시 같은 폼이 수정 모드로 펼쳐지며 삭제 버튼도 함께 노출.

## 파일 구성

```
kanban/
├── index.html        # 3개 컬럼 마크업, css/js 로드
├── css/style.css      # 보드/컬럼/카드/폼 스타일
├── js/board.js          # 순수 로직: createCard/addCard/updateCard/deleteCard/moveCard/findCard (단위테스트 대상)
├── js/storage.js          # localStorage 로드/저장 (loadBoard/saveBoard)
├── js/app.js                # DOM 렌더링 + 이벤트 + 드래그앤드롭 오케스트레이션
├── tests/board.test.js        # node:test로 board.js 검증
└── package.json                  # { "scripts": { "test": "node --test" } }
```

### `js/board.js` 함수 목록
- `COLUMNS`, `COLUMN_LABELS`
- `createBoard()` — `{ todo: [], inprogress: [], done: [] }`
- `createCard(title, description, id?)` — id 생략 시 `crypto.randomUUID()`(폴백 포함)
- `isValidColumn(columnId)`, `isValidTitle(title)`
- `addCard(board, columnId, card)` / `updateCard(board, columnId, cardId, updates)` /
  `deleteCard(board, columnId, cardId)` / `findCard(board, cardId)`
- `moveCard(board, cardId, fromColumnId, toColumnId, toIndex)` — 같은 컬럼 내 순서 변경과
  컬럼 간 이동을 모두 처리, 모두 불변(새 board 객체 반환)

### `js/storage.js`
- `STORAGE_KEY = 'kanban-board-v1'`
- `loadBoard(defaultBoard)` — localStorage 파싱 실패/없음이면 `defaultBoard` 반환
- `saveBoard(board)`

### `js/app.js`
- 모듈 로드 시 `storage.loadBoard(board.createBoard())`로 초기 상태 구성, `render()`로 그림
- 컬럼별 "+ 카드 추가" 버튼 → 인라인 폼 토글 → submit 시 `board.createCard` +
  `board.addCard` → `storage.saveBoard` → `render()`
- 카드 클릭 → 같은 폼이 수정 모드로 열림(제목/설명 채워짐) → 저장 시 `updateCard`,
  삭제 버튼은 `deleteCard`
- 드래그앤드롭: 카드에 `draggable="true"`, `dragstart`에 `cardId`/`fromColumn`을
  `dataTransfer`에 저장. 컬럼 리스트는 `dragover`에서 `preventDefault` + 마우스 y좌표
  기준으로 삽입 위치 계산(`getDragAfterElement` 헬퍼), `drop`에서 `board.moveCard` 호출
  → 저장 → 재렌더링.

## 테스트

```bash
cd day03/kanban && npm test
# 또는 node --test
```

`tests/board.test.js` 케이스: `createBoard` 초기 구조, `addCard`/`updateCard`/`deleteCard`
불변성, `findCard`, `moveCard`(같은 컬럼 내 순서 변경 / 다른 컬럼으로 이동 / 범위를 벗어난
index clamp).

## 검증 방법

- `npm test` 통과
- 브라우저에서 `index.html` 직접 열기(파일 프로토콜로도 동작해야 함, 모듈 의존 없음):
  각 컬럼에 카드 추가 → 드래그로 다른 컬럼 이동 → 카드 수정/삭제 → 새로고침 후
  localStorage에 저장된 상태가 유지되는지 확인

---

# v2 — Supabase 멀티유저 인증 도입 (2026-06-18)

## Context

`docs/` 기획 문서에 적혀 있던 "Supabase 기반 인증/멀티유저" 로드맵을 실제로
구현한다. 이메일/비밀번호 회원가입·로그인 + 사용자별 데이터 격리(RLS)를 붙이고,
저장소를 `localStorage`에서 Supabase(Postgres)로 옮긴다.

참고 구현체는 `day03/todoapp`의 Supabase Auth 패턴(`config.js`/`supabaseClient.js`/
`auth.js`, `login.html`/`signup.html`, 가입 트리거, RLS 정책) — 단 todoapp은
ESM(`<script type="module">`)으로 전환하며 `file://` 직접 열기를 포기했다. 이
칸반 프로젝트는 `file://` 호환을 의도적 제약으로 유지하므로, **ESM 대신
Supabase JS UMD CDN 빌드**를 평범한 `<script>` 태그로 로드해 기존 UMD 패턴
(`board.js`/`storage.js`와 동일 스타일)을 유지한다.

확정된 결정:
- **Supabase 프로젝트**: 새로 만들지 않고 todoapp이 쓰는 기존 프로젝트
  (`mkwodsholwmsgazddrqp.supabase.co`)를 재사용. `kanban_` 접두어로 `todo_`
  테이블과 공존(같은 `auth.users`를 공유 — todoapp/kanban 계정 공유는 의도된
  트레이드오프).
- **모듈 로딩**: UMD 전역 스크립트(CDN) 방식으로 `file://` 호환성 유지.
- **로그인 사용자 표시**: 닉네임 프로필 추가(`kanban_profiles` 테이블 + 가입
  트리거 + 헤더에 인사말 표시).

## Supabase 스키마 (SQL 에디터에서 사용자가 직접 실행)

```sql
-- 프로필
create table kanban_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null
);
alter table kanban_profiles enable row level security;
create policy "owner full access" on kanban_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- 보드 (1인 1보드 자동 생성, 멀티보드 UI는 이번 범위 밖)
create table kanban_boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '내 보드',
  created_at timestamptz not null default now()
);
alter table kanban_boards enable row level security;
create policy "owner full access" on kanban_boards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 카드
create table kanban_cards (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references kanban_boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  column_id text not null check (column_id in ('todo', 'inprogress', 'done')),
  title text not null,
  description text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);
alter table kanban_cards enable row level security;
create policy "owner full access" on kanban_cards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 가입 트리거: 프로필 + 기본 보드 자동 생성 (todoapp의 handle_new_user와
-- 이름이 겹치지 않게 별도 함수/트리거명 사용 — 같은 auth.users에 두 트리거가
-- 독립적으로 공존 가능)
create or replace function public.handle_new_kanban_user()
returns trigger as $$
declare
  new_board_id uuid;
begin
  insert into public.kanban_profiles (id, nickname)
  values (new.id, coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email, '@', 1)));

  insert into public.kanban_boards (user_id) values (new.id) returning id into new_board_id;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created_kanban
  after insert on auth.users
  for each row execute function public.handle_new_kanban_user();
```

## 파일 구조 변경

```
kanban_v1/
├── index.html          # 헤더에 닉네임 인사말 + 로그아웃 버튼, supabase script 태그, requireSession 가드
├── login.html           # 신규: 이메일/비밀번호 로그인 폼
├── signup.html           # 신규: 닉네임/이메일/비밀번호 회원가입 폼
├── css/style.css          # .auth-app/.auth-form/.error-message 등 추가
├── js/
│   ├── board.js              # 변경 없음 (순수 함수, 11개 단위테스트 그대로 유지)
│   ├── config.js             # 신규 UMD: window.KanbanConfig = { SUPABASE_URL, SUPABASE_ANON_KEY }
│   ├── supabaseClient.js     # 신규 UMD: window.KanbanSupabase = supabase.createClient(...)
│   ├── auth.js                # 신규 UMD: window.KanbanAuth = { signUp, signIn, signOut, getSession, requireSession, redirectIfAuthed }
│   ├── boardApi.js              # storage.js 대체: window.BoardApi = { fetchBoard, insertCard, updateCardRemote, deleteCardRemote, updatePositions }
│   └── app.js                    # board 상태를 Supabase로부터 비동기 로드/저장
└── storage.js (삭제)              # localStorage 어댑터 제거
```

CDN: `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`
(평범한 `<script>` 태그라 모듈 CORS 제약 없음 — `file://`에서도 로드 허용됨).

## 카드 CRUD를 Supabase로

전체 보드를 한 번에 덮어쓰는 방식 대신, todoapp처럼 **동작별 CRUD 호출**:
추가는 insert 후 반환된 row를 `board.addCard`로 로컬 반영, 수정/삭제는
update/delete 후 `board.updateCard`/`deleteCard`로 로컬 반영, 드래그이동은
`board.moveCard`로 로컬 재계산 후 영향받은 컬럼의 `position`(+ 컬럼이동 시
`column_id`)을 일괄 update. 모든 핸들러는 `await 원격호출() → render()` 순서
유지, 실패 시 `boardApi.fetchBoard()`로 서버 상태 재동기화.

## 검증

1. `npm test` (board.js 무변경, 11개 그대로 통과)
2. Supabase SQL 실행 후 브라우저로 가입→로그인→CRUD→드래그이동→로그아웃→
   RLS(타 계정 데이터 비노출) 확인
3. `index.html`을 `file://`로 직접 열어도 로그인 화면까지 정상 진입하는지 확인
4. Playwright로 전체 플로우 스크린샷 캡처
