# SvelteKit 이전 계획 (제안)

대상 스택: SvelteKit 2 + Svelte 5(runes) + TypeScript + SCSS, `adapter-static`(GitHub Pages 배포).

## 원칙

1. **순수 로직과 UI를 먼저 분리한다.** 술식 계산·전투 틱·기록/해금 로직은 DOM 의존이 없어
   그대로 TS 모듈로 옮기고 단위 테스트를 붙일 수 있다.
2. **localStorage 키를 그대로 유지한다.** 기존 플레이어의 슬롯/덱/기록이 이전 후에도 살아남는다.
   `normalizeSpell()` 검증 로직도 반드시 함께 가져온다.
3. **`innerHTML` 재생성 → Svelte 반응형 템플릿.** MutationObserver 번역, 수동 재렌더 호출
   (`renderSlots()` 등 산재한 호출)이 전부 필요 없어진다.
4. **모바일 몽키패치는 본체에 통합한다.** 패치 IIFE의 기능(터치 배치, 보드 스케일)을
   해당 컴포넌트의 정식 코드로 흡수한다.

## 제안 디렉터리 구조

```
src/
├─ lib/
│  ├─ game/                      # 순수 로직 (DOM 의존 0, 테스트 대상)
│  │  ├─ constants.ts            # TICK_SEC, MAPS, STAR_THRESHOLDS, TOOL_* ...
│  │  ├─ types.ts                # Spell, Component, Monster, Cast, Effect, Binding ...
│  │  ├─ spell-stats.ts          # calculateSpellStats + buildConnectionGraph + 인접 계산
│  │  ├─ battle.ts               # updateBattleTick/spawnMonster/tryCast/resolveCast의 순수 버전
│  │  ├─ records.ts              # 기록/별/해금/마나 보너스 계산
│  │  └─ spell-normalize.ts      # normalizeSpell/normalizeType/clampInt
│  ├─ state/                     # Svelte 5 runes 상태 (.svelte.ts)
│  │  ├─ game.svelte.ts          # game 객체 → class GameState ($state)
│  │  ├─ designer.svelte.ts      # designer 객체 → class DesignerState
│  │  └─ settings.svelte.ts      # 키 바인딩/덱/언어/자동발사 등 영속 설정
│  ├─ storage.ts                 # localStorage IO (키 상수 유지, browser 가드, try/catch)
│  ├─ i18n/                      # 키 기반 메시지 사전 (ko.ts / en.ts)
│  ├─ components/
│  │  ├─ Hud.svelte
│  │  ├─ MainMenu.svelte
│  │  ├─ Toast.svelte
│  │  ├─ LanguageGate.svelte
│  │  ├─ battle/
│  │  │  ├─ BattleCanvas.svelte  # canvas + rAF 루프 ($effect로 시작/정리)
│  │  │  ├─ SlotPanel.svelte     # 슬롯 카드 5개 + 자동 토글 + 쿨다운 바
│  │  │  ├─ SpeedControls.svelte
│  │  │  └─ SpellPreview.svelte  # piece 모양 단일 구현 (설계판/미리보기/튜토리얼 공용)
│  │  ├─ designer/
│  │  │  ├─ DesignerPanel.svelte
│  │  │  ├─ ToolBar.svelte       # SVG 아이콘 컴포넌트화
│  │  │  ├─ DesignBoard.svelte   # 배치/드래그/터치/고스트/스케일
│  │  │  ├─ SpellStats.svelte
│  │  │  └─ DeckManager.svelte
│  │  └─ modals/
│  │     ├─ MapSelectModal.svelte
│  │     ├─ KeySettingsModal.svelte
│  │     └─ TutorialModal.svelte
│  └─ styles/
│     ├─ _variables.scss         # :root 팔레트 → SCSS 변수 + CSS 커스텀 프로퍼티 유지
│     ├─ _mixins.scss            # panel/modal/glow 반복 패턴
│     └─ global.scss             # reset, body 배경, 토스트 등 전역
└─ routes/
   ├─ +layout.ts                 # prerender = true (이미 설정됨)
   ├─ +layout.svelte             # global.scss import, LanguageGate/Toast 호스팅
   └─ +page.svelte               # 게임 셸: 상태에 따라 battle layout / designer 전환
```

라우트는 1개로 충분하다 (화면 전환이 URL이 아니라 `game.state` 머신이므로).

## 레거시 → 신규 매핑 요약

| 레거시                                 | 이전 위치                        | 비고                                                              |
| -------------------------------------- | -------------------------------- | ----------------------------------------------------------------- |
| 667–695행 개발 메모                    | 각 모듈 doc 주석                 | 계약(상태 전환·기록 저장 규칙)은 코드 주석으로 보존               |
| `els` DOM 캐시                         | 삭제                             | Svelte 바인딩으로 대체                                            |
| `setState()`                           | `GameState.setState()`           | body 클래스 토글은 +page.svelte의 `class:` 바인딩                 |
| `loop()`/accumulator                   | BattleCanvas의 `$effect`         | 컴포넌트 unmount 시 `cancelAnimationFrame` 정리                   |
| `renderBattle()`                       | BattleCanvas 내부 함수           | 캔버스 그리기 코드는 거의 그대로 이식 가능                        |
| `renderSlots()` 등 수동 재렌더         | 삭제                             | `$state`/`$derived` 반응성으로 자동화                             |
| `updateCooldownBars()` (매 프레임 DOM) | `$derived` + CSS width           | 또는 캔버스/CSS 변수로                                            |
| `EN_REPLACEMENTS` 치환 번역            | `i18n/` 키 기반 사전             | MutationObserver·reload 제거. 기존 한국어 문자열이 키 추출의 소스 |
| `confirm()` (전체 삭제)                | 자체 확인 모달                   | 번역 가능해짐                                                     |
| 모바일 패치 IIFE                       | DesignBoard/레이아웃 코드에 통합 | 터치 이벤트는 pointer events로 통일 권장                          |
| `clone()` (JSON)                       | `structuredClone`                |                                                                   |
| `Date.now()` id                        | `crypto.randomUUID()` 권장       | 저장 호환에는 영향 없음 (id는 표시용 아님)                        |

## 단계별 이전 순서 (PR 단위 제안)

1. **타입 + 순수 로직 이전**: `constants.ts`, `types.ts`, `spell-stats.ts`, `spell-normalize.ts`,
   `records.ts` + Vitest 단위 테스트 (계산 공식 회귀 방지 — breakdown 문자열까지 비교하면 완벽).
2. **storage 계층**: 키 상수/로더/세이버. SSR·프리렌더 가드 필수
   (`import { browser } from '$app/environment'` — GitHub Pages 프리렌더 시 `localStorage` 부재).
3. **상태 클래스**: `game.svelte.ts` / `designer.svelte.ts` — 레거시 `game`/`designer` 필드 그대로.
4. **설계 화면**: DesignBoard(배치/드래그/고스트/회전/터치) → SpellStats → ToolBar → DeckManager.
5. **전투 화면**: BattleCanvas(루프+렌더) → SlotPanel → HUD/Speed.
6. **모달들**: MapSelect → KeySettings → Tutorial → LanguageGate.
7. **i18n 전환**: 마지막에 일괄 (그 전까지는 한국어 고정으로 동작 확인).
8. **레거시 파일 제거**: `Jesulkr_v1.5.html`은 검증 완료까지 참조용으로 보존.

## 주의사항 / 함정

- **SSR/프리렌더**: 모든 `localStorage`·`window`·`matchMedia` 접근은 `browser` 가드 또는
  `onMount` 이후로. 상태 클래스 생성자에서 바로 로드하는 레거시 패턴(1029행)을 그대로 옮기면
  빌드(프리렌더) 단계에서 죽는다.
- **GitHub Pages base 경로**: 정적 자산을 추가하게 되면 `$app/paths`의 `base`/`assets` 사용
  (현재 게임은 외부 자산이 없어 해당 없음).
- **키 입력 우선순위**: `onKeyDown`의 모달 우선순위 체인(1251–1308행)을 컴포넌트로 쪼갤 때
  순서가 깨지기 쉽다. 전역 keydown 핸들러 하나를 유지하고 상태 머신으로 분기하는 쪽이 안전.
- **slot 클릭의 캡처 단계 리스너**(1239행): Svelte로 옮길 때 자동 토글 버튼에 `onclick` +
  `stopPropagation`으로 단순화 가능.
- **배속과 결정성**: 틱 로직은 `Math.random()` 의존 (스폰 간격/HP/속도). 테스트 시 RNG 주입
  가능하게 만들면 좋다 (`battle.ts`에 rng 파라미터).
- **이미 알려진 코드 불일치**: 맵 2 desc의 별 점수 문구([game-rules.md](game-rules.md) 참조), `confirm()` 문구의
  영어 치환 누락 — 이전하면서 정리.

## 이전 검증 체크리스트

- [ ] 같은 components 입력에 대해 `calculateSpellStats` 결과(스탯+breakdown)가 레거시와 일치
- [ ] 레거시 localStorage 데이터(슬롯/덱/기록/키/해금)를 가진 브라우저에서 그대로 로드됨
- [ ] 5가지 상태 전환(design↔ready/battle/paused/gameover) + 복귀 상태 기억 동작
- [ ] 배속 4단계에서 쿨다운/스폰/보스 주기가 함께 가속
- [ ] pure 모드에서 자동 발사 완전 차단, 기록 분리 저장
- [ ] 치트 "1111" 동작
- [ ] 모바일: 슬롯 탭 발사, 설계판 터치 배치, 11×11 스케일 축소
- [ ] 영어 모드 전체 화면 번역 (캔버스 텍스트·토스트 포함)
