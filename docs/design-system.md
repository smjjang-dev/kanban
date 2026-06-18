# Design System — 칸반 보드 웹앱

`css/style.css`에서 추출한 현재 스타일 토큰과, 향후 확장 방향을 정리한다.

## 현재 — 색상

| 용도 | 값 | 사용처 |
|---|---|---|
| 배경(페이지) | `#f4f5f7` | `body` |
| 배경(컬럼) | `#ebecf0` | `.column`, `.card-count`, `.cancel-btn` 배경 |
| 배경(카드/폼) | `#ffffff` | `.card`, `.card-form`, `.app-header` |
| 테두리(입력) | `#dfe1e6` | `.card-form input/textarea`, `.app-header` 하단 보더 |
| 텍스트(기본) | `#172b4d` | `body`, `.cancel-btn` 텍스트 |
| 텍스트(보조) | `#44546f` | `.column-header h2`, `.card-count`, `.add-card-btn` |
| 텍스트(설명) | `#5e6c84` | `.card-description` |
| 강조(저장) | `#0052cc` | `.save-btn` |
| 위험(삭제) | `#de350b` | `.delete-btn` |
| 드래그 강조 | `#d6e4ff` | `.card-list.drag-over` |

## 현재 — 타이포그래피

- 폰트: 시스템 폰트 스택(`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
- 크기: 헤더 제목 `20px`, 컬럼 제목 `14px`(uppercase, letter-spacing `0.04em`),
  카드 제목 `14px`(bold), 카드 설명/폼 입력 `13px`, 카드 개수 배지 `12px`

## 현재 — Spacing & Shape

- 외부 여백: 보드 패딩 `24px`, 컬럼 간 간격 `16px`(`gap`)
- 내부 여백: 컬럼 패딩 `12px`, 카드 패딩 `10px 12px`
- 모서리: 컬럼 `border-radius: 8px`, 카드/폼 `border-radius: 6px`, 배지
  `border-radius: 999px`(pill)
- 그림자: 카드 `box-shadow: 0 1px 2px rgba(9, 30, 66, 0.25)`, hover 시
  `0 2px 6px rgba(9, 30, 66, 0.3)`

## 현재 — 컴포넌트

- **카드**: 흰 배경 + 그림자, `cursor: grab`, 드래그 중 `.dragging`(opacity 0.4)
- **컬럼**: 회색 배경 컨테이너, 헤더(제목 + 카드 개수 배지) + 카드 리스트 + 추가 버튼
- **폼 버튼 3종**: `.save-btn`(파랑 채움), `.cancel-btn`(회색 채움), `.delete-btn`
  (빨강 채움, `margin-right: auto`로 좌측 정렬해 저장/취소와 시각적으로 분리)
- **드롭존 강조**: `.card-list.drag-over`로 드래그 중인 카드를 받을 컬럼을 옅은
  파란 배경으로 표시

## 현재 — 반응형 레이아웃

`.board`는 `flex-wrap: wrap`, `.column`은 `flex: 1 1 280px`(고정 `min-width` 없음)로
너비에 따라 자연스럽게 줄바꿈된다: 데스크톱(3컬럼 한 줄), 태블릿 폭(2컬럼+1컬럼으로
줄바꿈) 모두 가로 스크롤 없이 보인다. 700px 이하에서는 `@media (max-width: 700px)`로
`.board { flex-direction: column }` + `.column { width: 100% }`을 적용해 모바일에서
컬럼이 세로로 쌓이도록 강제한다(Playwright로 1280/800/375px 3개 뷰포트에서 가로
스크롤 없음을 확인).

## 향후 — 디자인 시스템 확장

- 색상/spacing 값을 CSS 커스텀 프로퍼티(`:root { --color-accent: #0052cc; ... }`)로
  토큰화해 재사용성과 다크모드 전환 비용을 낮춤
- 다크모드 대응(현재는 라이트 테마만 존재)
- 버튼/배지 등을 재사용 가능한 컴포넌트 단위(클래스 variant 체계)로 명문화
