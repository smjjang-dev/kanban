# Database Design — 칸반 보드 웹앱

기술 배경은 [`trd.md`](trd.md) "향후 기술 로드맵 — Supabase 도입 시 어댑터 전략"
참고.

## 현재 데이터 모델 (참고용 — 실제 DB 아님)

현재 앱은 백엔드/DB가 없고 브라우저 `localStorage`에 단일 키로 보드 전체를
저장한다(`js/storage.js`, `js/board.js`).

- 키: `kanban-board-v1`
- 값(JSON):
  ```json
  {
    "todo": [ { "id": "...", "title": "...", "description": "...", "createdAt": "ISO 8601" } ],
    "inprogress": [ ... ],
    "done": [ ... ]
  }
  ```
- 카드 순서는 배열 내 위치로 표현(별도 `position` 컬럼 없음)
- 사용자/보드 구분 없음(브라우저 1개 = 보드 1개)

아래는 이 모델을 그대로 옮기는 것이 아니라, **향후 Supabase(Postgres + Auth) 도입을
가정한 신규 스키마 설계**다.

## 향후 Supabase 스키마 (제안)

`day03/todoapp`의 컨벤션(테이블 prefix로 같은 프로젝트 내 다른 용도와 구분, RLS로
사용자별 격리)을 따라 `kanban_` prefix를 사용한다.

```sql
-- 보드 (멀티보드 대비)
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
```

- `column_id`는 `text check` 제약으로 현재 `js/board.js`의 `COLUMNS` 3종과 일치시킨다
  (`day03/todoapp`의 `priority` 컬럼과 동일한 패턴)
- `position`은 `js/board.js`의 `moveCard()`가 반환하는 배열 순서를 그대로 정수로
  직렬화해 저장(컬럼 내 순서, `todo_todos.position`과 동일한 의도)
- 카드 CRUD는 `kanban_cards`에 대한 단순 insert/update/delete로 매핑되고, 드래그
  종료 시 영향받은 카드들의 `position`을 일괄 update(현재 `js/app.js`의
  `moveCard()` 호출 → `persist()` 자리를 Supabase 호출로 교체)

### 향후 확장 — 컬럼 커스터마이징

컬럼 추가/삭제/이름변경까지 지원하려면 `column_id`를 고정 3종 `text check`가 아니라
별도 테이블로 분리해야 한다(이번 설계 범위 밖, 후보만 기록):

```sql
create table kanban_columns (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references kanban_boards(id) on delete cascade,
  name text not null,
  position integer not null default 0
);
```
이 경우 `kanban_cards.column_id`는 `kanban_columns.id`를 참조하는 FK로 변경.

## RLS 정책 요약

`kanban_boards`/`kanban_cards` 모두 `auth.uid() = user_id`로 소유자만 접근 가능
(`day03/todoapp`의 `todo_todos` 정책과 동일 패턴). 협업(다중 사용자 보드 공유)을
지원하려면 별도 `kanban_board_members` 매핑 테이블과 정책 추가가 필요(로드맵,
[`prd.md`](prd.md) "실시간 협업" 참고).
