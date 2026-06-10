# 개요

## 게임 소개

**Jesulkr**는 "회로 설계 + 레인 디펜스" 하이브리드 게임입니다.

- **설계(Designer)**: 격자 프레임(1×1 ~ 11×11)에 마나·회로 부품을 배치해 "술식(spell)"을 만든다.
  프레임 크기가 곧 쿨타임이 되고, 부품 연결 상태에 따라 마나 비용과 데미지가 계산된다.
- **전투(Battle)**: 5개 레인 위에서 몬스터가 내려오고, 슬롯에 저장한 술식을 수동(키/탭) 또는
  자동 발사로 사용해 기지(HP 20)를 지킨다. 처치 점수로 별을 모아 다음 맵과 부품을 해금한다.

언어는 한국어/영어 2개를 지원하며(첫 방문 시 선택), 모바일 터치 환경도 지원한다.

## 파일 구성 (라인 맵)

단일 HTML 파일이며 외부 의존성과 빌드 과정이 전혀 없다.

| 구간                 | 라인      | 내용                                                         |
| -------------------- | --------- | ------------------------------------------------------------ |
| `<head>`             | 1–6       | 메타, 타이틀                                                 |
| `<style>`            | 7–463     | 전체 CSS (약 460라인, 압축된 멀티룰 라인)                    |
| `<body>` HTML        | 465–661   | 모달 4종 + HUD + 전투/설계 패널 마크업                       |
| `<script>` IIFE      | 663–2858  | 게임 전체 로직 (`"use strict"`, 전역 오염 없음)              |
| └ 개발 메모 주석     | 667–695   | 원작자가 남긴 10개 항목의 설계 노트 (필독)                   |
| └ 상수/설정          | 697–758   | localStorage 키, 별 임계값, 맵 정의, 틱/마나 상수, 부품 설명 |
| └ i18n 테이블        | 762–872   | `EN_REPLACEMENTS` 한→영 치환 테이블 (~250쌍)                 |
| └ i18n 함수          | 875–1007  | 언어 게이트, 문자열 치환, MutationObserver 번역              |
| └ DOM 캐시/전역 상태 | 1009–1037 | `els`(getElementById 캐시), `game`, `designer` 객체          |
| └ 초기화/튜토리얼    | 1040–1192 | `init()`, 모바일 판정, 튜토리얼 5스텝                        |
| └ 이벤트 바인딩      | 1194–1309 | `setupEvents()`, `onKeyDown()` (모달 우선순위 처리)          |
| └ 게임 루프/상태     | 1311–1352 | rAF 루프, 고정 틱, `setState()`, HUD, 토스트                 |
| └ 전투 흐름          | 1354–1503 | 전투 시작/재시작, 맵 선택, 기록 모드, 치트, 배속             |
| └ 전투 엔진          | 1505–1668 | 틱 업데이트, 스폰, 캐스팅, 명중 해결, 캔버스 렌더링          |
| └ 슬롯 UI            | 1670–1719 | 슬롯 카드 렌더, 자동 발사 토글, 미리보기                     |
| └ 설계기             | 1721–2033 | 보드 렌더, 도구/배치/삭제/회전, 해금 검사, 저장              |
| └ 술식 계산 핵심     | 2036–2134 | `calculateSpellStats()`, 도선 연결 그래프                    |
| └ 기록/별/해금       | 2136–2305 | 맵 기록(모드별), 별 계산, 마나 보너스, 맵 해금               |
| └ 덱                 | 2307–2405 | 10덱 × 5슬롯 저장/로드, 덱 이름                              |
| └ 키 바인딩          | 2408–2627 | 슬롯 5키 + 공통 조작 8키, 캡처 UI, 충돌 검사                 |
| └ 저장/유틸          | 2630–2750 | 슬롯/설정 저장, `normalizeSpell()`, 전체 초기화              |
| └ 모바일 패치        | 2753–2854 | 별도 IIFE — 기존 함수를 몽키패칭해 터치/스케일 지원          |
| └ 진입점             | 2857      | `init()` 호출                                                |

## 기술 특성

- **의존성 0**: 라이브러리·프레임워크·폰트·이미지 없음. 아이콘도 인라인 SVG 문자열.
- **렌더링 이원화**: 전투 화면은 `<canvas>` 2D(720×520), 나머지 UI는 전부 DOM.
  DOM 갱신은 `innerHTML` 재생성 방식 (`renderSlots()`, `renderMapCards()` 등).
- **고정 틱 게임 루프**: `requestAnimationFrame` + accumulator 패턴. `TICK_SEC = 1/20`(20Hz).
  배속(1/2/4/8)은 accumulator 적산 속도만 높여서 쿨타임·스폰·이동이 모두 함께 빨라진다 (1311–1318행).
- **영속성**: localStorage만 사용. 키 17개, 버전 마이그레이션 로직 포함 (→ [data-storage.md](data-storage.md)).
- **i18n**: 한국어가 소스 언어. 영어는 문자열 치환 테이블 + 정규식 후처리 + MutationObserver
  로 DOM을 통째로 번역하는 방식 (→ [ui-structure.md](ui-structure.md)).
- **몽키패칭 패치 레이어**: 파일 끝의 모바일 안정성 패치가 `setupEvents`/`renderDesigner`/
  `setState`/`updateMobileLayout`을 래핑한다 (2829–2853행). 이전 시 본체에 통합해야 한다.

## 부트스트랩 흐름

```
init() (1051행)
 ├─ initLanguageGate()        // 언어 미선택 시 languageModal 표시
 ├─ updateMobileLayout()      // body.mobile-layout 토글
 ├─ buildFrameSelectors() / setupToolButtons() / buildDeckSelector()
 ├─ loadSlots()               // localStorage → game.slots (normalizeSpell 검증)
 ├─ setupEvents()             // 전체 이벤트 바인딩 (+모바일 터치 패치)
 ├─ setState(저장된 술식/덱 있으면 "ready", 없으면 "design")
 ├─ maybeAutoShowTutorial()   // 첫 방문 + 빈 슬롯이면 튜토리얼 자동 표시
 └─ requestAnimationFrame(loop)
```

`game` 객체 초기화 시점(1029–1035행)에 이미 `loadUnlocks()`, `loadDecks()`, `loadRecords()` 등
localStorage 로더가 전부 실행된다 — 모듈 분리 시 로드 순서에 주의.

## 원작자 개발 메모 (667–695행 요약)

코드 상단 주석에 명시된 핵심 계약:

1. 화면 상태 전환은 `setState()` 하나로만 한다.
2. `castTime`(쿨타임)과 명중 지연(`HIT_DELAY_TICKS=4`, 전 술식 공통)은 별개다.
3. 점수 = 처치한 몬스터 `maxHp × 10`.
4. 규칙 변경 시 `calculateSpellStats()` + `TOOL_DESCRIPTIONS`를 함께 수정한다.
5. 스폰 주기는 게임 밸런스용 하한이 없고, 무한 루프 방지용 1틱 하한만 있다.
6. 덱과 현재 슬롯은 분리되어 있다 (슬롯 변경은 덱에 자동 반영되지 않음).
7. 기록은 전투를 실제 시작한 맵(`activeRunMapId`)·모드(`activeRunMode`)에만 저장한다
   — `currentMap`은 맵 선택창에서 미리 바뀔 수 있어 fallback으로 쓰면 기록 복제 버그가 난다.
