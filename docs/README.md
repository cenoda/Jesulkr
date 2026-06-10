# Jesulkr 레거시 코드 분석 문서

`Jesulkr_v1.5.html`(단일 파일 게임, 2,862라인 / 206KB)을 SvelteKit 프로젝트로 분해·이전하기 전에
구조를 분석한 문서 모음입니다.

| 문서                                   | 내용                                                           |
| -------------------------------------- | -------------------------------------------------------------- |
| [overview.md](overview.md)             | 게임 개요, 파일 레이아웃(라인 맵), 기술 특성, 부트스트랩 흐름  |
| [game-rules.md](game-rules.md)         | 게임 규칙 — 부품, 술식 계산 공식, 전투 엔진, 맵/별/해금, 기록  |
| [ui-structure.md](ui-structure.md)     | 화면 상태 머신, DOM 구조, CSS 구조, i18n, 모바일 대응          |
| [data-storage.md](data-storage.md)     | localStorage 키 전체 목록, 데이터 모델, 버전 마이그레이션 로직 |
| [code-reference.md](code-reference.md) | JS 함수 카탈로그 (시스템별, 라인 번호 포함)                    |
| [migration-plan.md](migration-plan.md) | SvelteKit + Svelte 5 + SCSS 분해 이전 계획 제안                |

라인 번호는 모두 프로젝트 루트의 `Jesulkr_v1.5.html` 기준입니다.
