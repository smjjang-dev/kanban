# 작업 기록 (WORKFLOW)

이 문서는 `day03/kanban_v1`에서 사용자가 작성한 프롬프트 원문과, 그에 대응해 수행한
작업을 시간순으로 기록한다. 프롬프트는 그대로 인용하고, 작업 내용은 요약한다.
개인정보·키·비밀번호 등 공개되면 안 되는 정보는 리터럴 값을 적지 않고 마스킹해서
기록한다(예: "Supabase 프로젝트 URL", "anon key"처럼 지칭만 하고 실제 값은 생략).

## 1. 멀티유저 인증 업그레이드 요청

> 칸반보드 업그레이드 할거야 1. 멀티유저사용 이메일로 회원가입하고 인증할거야 2.회원가입 및 인증은  supabase의 기능을 이용할거고 이미 만들어진    docs폴더내를 참고하고 테이블명은  kanban_ 접두어를 붙일거야

- `day03/kanban`(백엔드 없음, `localStorage` 버전)을 베이스로 `day03/kanban_v1`을
  신설해 Supabase Auth(이메일/비밀번호) + 멀티유저 데이터 격리(RLS)를 추가
- 기존 `docs/` 기획 문서의 로드맵을 따라 `kanban_` 접두어 테이블(`kanban_profiles`/
  `kanban_boards`/`kanban_cards`) 스키마와 가입 트리거 SQL을 설계해 사용자에게 제시
- `file://` 직접 열기 호환을 유지하기 위해 todoapp과 달리 ESM 대신 Supabase JS
  UMD CDN 빌드를 평범한 `<script>` 태그로 로드하는 방식 채택(`config.js`/
  `supabaseClient.js`/`auth.js`/`boardApi.js`를 UMD 전역 스타일로 신규 작성,
  `js/board.js`는 순수 함수라 무변경)
- `login.html`/`signup.html` 신규 작성, `index.html`에 로그인 가드·로그아웃·닉네임
  인사말 추가

## 2. 테이블 생성 완료 후 다음 단계 진행

> supabase에 테이블생성완료해서 다음 진행해줘

- 사용자가 Supabase SQL 에디터에서 스키마(프로필/보드/카드 테이블 + RLS 정책 +
  가입 트리거)를 직접 실행 완료했음을 확인
- `js/app.js`를 `localStorage` 기반에서 `boardApi`를 통한 Supabase 비동기 CRUD로
  전환(추가/수정/삭제/드래그이동 모두 원격 호출 후 재렌더링)
- 단위테스트(`board.js`, 11개) 통과 확인 + 브라우저로 가입→로그인→카드 CRUD→
  드래그이동→로그아웃 수동 검증

## 3. 커밋 및 배포

> 컷밋하고 배포해줘

- 모노레포(`weable-kosa/kosa-vibecoding-2026-3rd`)에 `kanban_v1` 커밋·push
- 배포 저장소(`smjjang-dev/kanban`)에 동일 파일을 복사해 커밋·push — 이 저장소는
  이전에 백엔드 없는 `day03/kanban` 버전이 먼저 배포돼 있던 자리였고, 이번 push로
  Supabase 멀티유저 버전으로 교체됨
- README/스크린샷도 Supabase 인증 버전 화면에 맞게 갱신

## 4. 테스트 데이터 정리 규칙 확립

> 앞으로 테스트한 데이터는 마지막에 삭제해줘

- 검증 과정에서 만든 테스트 계정/카드 등은 검증이 끝나면 즉시 정리한다는 규칙을
  확립(향후 이 프로젝트에서 수동 검증할 때마다 적용)

## 5. WORKFLOW.md 신설

> kanban_v1에도 동일한 작업 기록(WORKFLOW.md) 추가해줘

- `day03/todoapp`의 `WORKFLOW.md` 패턴을 그대로 가져와 `day03/kanban_v1`에도
  프롬프트 원문 + 작업 요약 + 마스킹 원칙을 적용한 작업 기록 문서를 신설
- `README.md` "더 알아보기" 목록에 `WORKFLOW.md` 링크 추가
