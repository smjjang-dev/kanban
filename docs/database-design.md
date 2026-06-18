# Database Design — 칸반 보드 웹앱

기술 배경은 [`trd.md`](trd.md) 참고. 아래 스키마는 Supabase 대시보드 SQL
에디터에서 실행해 적용한 것이다(에이전트가 대신 실행할 수 없어 사용자가 직접
수행). `day03/todoapp`이 쓰는 기존 Supabase 프로젝트(`mkwodsholwmsgazddrqp.supabase.co`)
를 그대로 재사용하며, `kanban_` 접두어로 `todo_` 테이블과 공존한다(같은
`auth.users`를 공유).

## 적용된 Supabase 스키마

```sql
-- 프로필(닉네임)
create table kanban_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null
);
alter table kanban_profiles enable row level security;
create policy "owner full access" on kanban_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- 보드 (가입 시 트리거가 사용자당 1건 자동 생성, 멀티보드 UI는 범위 밖)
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

-- 가입 트리거: 프로필 + 기본 보드 자동 생성
-- (todoapp의 handle_new_user와 이름이 겹치지 않도록 별도 함수/트리거명 사용 —
--  같은 auth.users에 두 AFTER INSERT 트리거가 독립적으로 공존 가능)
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

- `column_id`는 `text check` 제약으로 `js/board.js`의 `COLUMNS` 3종과 일치시킨다
  (`day03/todoapp`의 `priority` 컬럼과 동일한 패턴)
- `position`은 `js/board.js`의 `moveCard()`가 반환하는 배열 순서를 그대로 정수로
  직렬화해 저장(컬럼 내 순서, `todo_todos.position`과 동일한 의도)
- 카드 CRUD는 `kanban_cards`에 대한 단순 insert/update/delete로 매핑되고, 드래그
  종료 시 영향받은 컬럼(들)의 카드들의 `position`(과 컬럼 이동 시 `column_id`)을
  일괄 update(`js/boardApi.js`의 `updatePositions`, `js/app.js`의 `moveCard()`
  호출 직후)
- 클라이언트 매핑은 `js/boardApi.js` 참고: `fetchProfile`/`fetchBoard`/
  `insertCard`/`updateCardRemote`/`deleteCardRemote`/`updatePositions`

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

`kanban_profiles`는 `auth.uid() = id`, `kanban_boards`/`kanban_cards`는
`auth.uid() = user_id`로 모두 소유자만 접근 가능(`day03/todoapp`의 `todo_profiles`/
`todo_todos` 정책과 동일 패턴). 가입 트리거(`handle_new_kanban_user`)는
`security definer`로 RLS를 우회해 신규 사용자의 프로필/기본 보드를 생성한다.
협업(다중 사용자 보드 공유)을 지원하려면 별도 `kanban_board_members` 매핑
테이블과 정책 추가가 필요(로드맵, [`prd.md`](prd.md) "실시간 협업" 참고).
