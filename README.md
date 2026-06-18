# 칸반 보드 (Supabase 인증)

서버/빌드 도구 없는 칸반 보드. Supabase(Auth + Postgres)로 이메일/비밀번호
회원가입·로그인을 지원하고, 사용자별로 보드가 격리된다(RLS). 컬럼은 `할 일` /
`진행 중` / `완료` 3개로 고정이며, 카드 추가·수정·삭제와 컬럼 간 드래그앤드롭
이동을 지원한다.

**배포 사이트**: https://smjjang-dev.github.io/kanban/

## 주요 기능

- 이메일/비밀번호 회원가입·로그인·로그아웃(Supabase Auth), 비로그인 상태로는
  보드에 접근할 수 없음
- 가입 시 닉네임을 입력받아 헤더에 인사말로 표시
- 사용자별 데이터 격리(RLS) — 다른 사용자의 카드는 보이지 않음
- 컬럼별 "+ 카드 추가" 버튼으로 카드 생성(제목 필수, 설명 선택)
- 카드 클릭 시 같은 폼이 수정 모드로 열리며 삭제 버튼도 함께 노출
- 네이티브 HTML5 Drag and Drop API로 카드를 같은 컬럼 내 순서 변경 및 다른
  컬럼으로 이동(CDN 라이브러리 없음)
- Supabase(Postgres)에 보드 상태를 저장해 기기/브라우저를 바꿔도 유지됨
- Supabase JS SDK를 ESM 대신 UMD CDN 빌드로 로드해 `<script type="module">`
  없이 `file://`로 직접 열어도 로그인 화면까지는 동작

## 화면으로 보는 사용법

### 1. 로그인

비로그인 상태로 접근하면 로그인 화면으로 이동한다. 계정이 없으면 회원가입
링크로 이동.

![로그인](screenshots/01-login.png)

### 2. 빈 보드

로그인하면 헤더에 닉네임 인사말이 표시되고, 처음에는 `할 일` / `진행 중` /
`완료` 3개 컬럼만 있는 빈 상태로 시작한다.

![빈 보드](screenshots/02-empty.png)

### 3. 카드 추가

각 컬럼의 "+ 카드 추가" 버튼을 누르면 제목/설명 입력 폼이 열리고, 저장하면
카드가 컬럼에 쌓인다.

![카드 추가](screenshots/03-cards-added.png)

### 4. 드래그앤드롭으로 이동

카드를 마우스로 끌어 다른 컬럼에 놓으면 그 컬럼으로 이동한다.

![드래그로 카드 이동](screenshots/04-drag-moved.png)

### 5. 카드 수정/삭제

카드를 클릭하면 같은 폼이 수정 모드로 열리며, 제목/설명을 바꾸거나 삭제 버튼으로
카드를 지울 수 있다.

![카드 수정 폼](screenshots/05-edit-form.png)

## 실행 방법

`index.html`을 브라우저로 바로 열면 된다(더블클릭 또는 `file://` 경로, 인터넷
연결 필요). 정적 서버로 띄워도 동일하게 동작한다:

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

`tests/board.test.js`가 `js/board.js`의 순수 로직(카드 CRUD, 드래그 이동)을
검증한다. `js/app.js`/`js/auth.js`/`js/boardApi.js`는 DOM·네트워크(Supabase)
의존이라 단위테스트 대상에서 제외하고 브라우저 수동 검증으로 커버한다.

## 더 알아보기

- [`CLAUDE.md`](CLAUDE.md) — 코드 구조와 개발 가이드
- [`docs/`](docs) — 기획 문서(제품 요구사항, 기술 요구사항, 사용자 플로우,
  데이터 모델, 디자인 시스템, 작업 목록, 테스트 케이스)
- [`plan.md`](plan.md) — 설계 결정 기록(v1 로컬 전용 → v2 Supabase 인증 도입)
- [`WORKFLOW.md`](WORKFLOW.md) — 작업 기록
