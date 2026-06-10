# UI 구조 / 상태 머신 / i18n

## 화면 상태 머신

상태는 `game.state` 하나이며 전환은 반드시 `setState()`(1320–1329행)를 거친다.

| 상태       | 보이는 화면                                      | 틱 진행 |
| ---------- | ------------------------------------------------ | ------- |
| `design`   | 설계 패널만 (`.layout` 숨김, `body.mode-design`) | ✕       |
| `ready`    | 전투 화면 (대기 오버레이)                        | ✕       |
| `battle`   | 전투 화면                                        | ○       |
| `paused`   | 전투 화면 (일시정지 오버레이)                    | ✕       |
| `gameover` | 전투 화면 (게임 오버 오버레이)                   | ✕       |

- `setState`는 `designerPanel` 표시 토글 + `body.mode-design`/`mode-play` 클래스 토글 +
  슬롯/HUD 재렌더만 수행한다. 전투 데이터 초기화는 `freshBattle()`(1354행) 별도.
- 설계 화면을 열 때 직전 상태를 `returnStateAfterDesign`에 기억했다가 닫을 때 복귀 (1330–1338행).
- 비전투 상태의 오버레이 문구는 `renderBattle()`이 캔버스 위에 직접 그린다 (1657–1660행).

## DOM 구조 (465–661행)

```
body
├─ #languageModal      첫 방문 언어 선택 게이트 (ko/en)
├─ #mainMenuWrap       우상단 고정 메뉴 (키 설정 / 튜토리얼 / 언어)
├─ .hud                상단 HUD (점수·마나·기지HP·생존·상태·맵) — PC 레이아웃용
├─ .layout             전투 레이아웃 (2컬럼 그리드)
│  ├─ section.combatPanel
│  │  ├─ #battleCanvas (720×520 고정 논리 해상도, CSS로 반응형 축소)
│  │  └─ .battleButtons  설계 열기 / 일시정지 / 재시작 / 맵 선택
│  └─ aside.slotPanel
│     ├─ .speedControls  배속 x1/x2/x4/x8
│     ├─ .battleTopHud   전투 중 미니 HUD
│     ├─ .autoReserveControl  자동 마나 보존 입력 (number 0~20)
│     └─ #slots          술식 슬롯 카드 5개 (JS 생성)
├─ section#designerPanel  설계 화면
│  ├─ 프레임 가로/세로 select + 회전 버튼
│  ├─ #toolBar           부품 버튼 9개 (data-tool, SVG 아이콘은 JS 주입)
│  ├─ #toolInfo          현재 도구 설명/공식
│  ├─ #designBoard       설계판 (absolute 배치, JS 생성)
│  └─ .sideControls      이름/스탯(#spellStats)/슬롯 저장/덱 관리/초기화/전투 시작
├─ #tutorialModal        튜토리얼 (5스텝, 시각 자료는 JS 생성)
├─ #mapModal             맵 선택 (별 요약, 치트 입력, 기록 모드, 맵 카드 3개)
├─ #keySettingsModal     키 설정 (슬롯 5 + 공통 조작 8)
└─ #toast                토스트 알림 (단일 엘리먼트 재사용)
```

- 모든 DOM 참조는 `els` 객체(1010–1026행)에 시작 시 1회 캐시된다.
- 동적 UI는 전부 `innerHTML` 재생성 또는 `createElement` 방식. 가상 DOM 없음.
- 인라인 `onclick` 없음 — 이벤트는 `setupEvents()`(1194행)에서 일괄 바인딩.
- `#slots` 클릭은 캡처 단계 리스너로 자동 발사 토글 버튼을 먼저 가로챈다 (1239행).

## 키 입력 우선순위 — `onKeyDown()` (1251–1309행)

```
키 캡처 중(keyCaptureTarget) > 키 설정 모달 > 튜토리얼 모달 > 메인 메뉴
> 입력 필드 포커스(Escape 제외 무시) > Ctrl/Meta/Alt 조합 무시
> Escape (모달 닫기 / 설계 닫기) > 슬롯 키(전투 중만) > 공통 조작 키
```

## CSS 구조 (7–463행)

| 구간    | 내용                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 8–13    | `:root` CSS 변수 — 색상 팔레트, `--cell:58px`, `--gap:4px`                                                                                 |
| 14–40   | 기본/HUD/레이아웃/슬롯/설계판/조각(piece) 모양/모달/토스트 — 한 줄 멀티룰 압축 스타일                                                      |
| 40행 끝 | PC(≥1100px) 고정 높이 레이아웃, ≤1050px 1컬럼, ≤820px 맵 카드 1열                                                                          |
| 42–96   | 추가 UI: 배속 버튼, 덱 컨트롤, 도구 아이콘 버튼                                                                                            |
| 97–116  | 우상단 고정 메뉴, 설계 제목 줄 여백                                                                                                        |
| 117–250 | 언어 게이트, 튜토리얼 모달, 키 설정 모달 등                                                                                                |
| 251–461 | **모바일 안정성 패치 CSS**: `body.mobile-layout` 전용 — 전투 캔버스 비율 유지, 하단 슬롯 바 압축, 설계판 가로 스크롤 제거, 모달 풀스크린화 |

부품 모양(`.piece.red`, `.piece.oval` 등)은 이미지 없이 `::before`/`::after` + box-shadow로 그린다.
같은 모양이 3곳에 중복 구현되어 있다: 설계판용 `.piece`, 슬롯 미리보기용 `.previewPiece`,
튜토리얼용 `.tutorialBoardPiece` — 이전 시 단일 컴포넌트로 통합 권장.

## i18n (영어 번역) — 762–1007행

- **소스 언어가 한국어**다. 마크업과 JS 문자열 모두 한국어로 쓰여 있다.
- `EN_REPLACEMENTS`: 약 250쌍의 [한국어, 영어] 치환 테이블. **긴 문자열 우선**(길이 내림차순 정렬)
  으로 부분 치환 충돌을 줄인다. 그 후 정규식 후처리(`맵 N`→`Map N`, `N초`→`Ns` 등, 935–949행).
- `applyLanguage()`: TreeWalker로 모든 텍스트 노드 + placeholder/title 속성을 치환.
- `startTranslationObserver()`: MutationObserver가 동적으로 생성되는 DOM(`innerHTML` 재생성)을
  rAF 타이밍에 자동 재번역. `isTranslatingDom` 플래그로 자기 변이 무한루프 방지.
- 토스트/캔버스 텍스트는 출력 직전에 `translateForLang()`을 직접 호출.
- 메뉴에서 언어 변경 시 `location.reload()`로 전체 새로고침 (1204–1205행).
- 언어 선택은 `jesulkr_language_v1`에 저장. 미선택 시 첫 화면에서 게이트 모달 강제.

> ⚠️ 한계: `confirm()` 네이티브 다이얼로그(저장 전체 삭제, 2673행)는 번역을 거치지 않아
> 영어 모드에서도 한국어로 뜬다. 치환 기반이라 영어 문장 품질이 테이블 순서에 민감하다.
> 이전 시 키 기반 메시지 사전으로 교체 권장 (→ [migration-plan.md](migration-plan.md)).

## 모바일 대응

- 판정: `(pointer: coarse)` 미디어쿼리 **또는** 너비 ≤ 820px → `body.mobile-layout` (1043행).
  resize/orientationchange마다 재평가.
- 모바일 전용 동작:
  - 전투 중 슬롯 카드를 **탭하면 발사** (PC는 키보드 전용, 1688행).
  - 설계판 터치 배치: touchstart/move를 가짜 마우스 이벤트로 변환해 기존 핸들러 재사용 (2784–2827행).
  - 11×11 프레임이 화면에 들어가도록 설계판을 `transform: scale()`로 축소 (2765–2782행).
- 이 동작들은 파일 끝 IIFE가 `setupEvents`/`renderDesigner`/`setState`/`updateMobileLayout`을
  몽키패칭해서 주입한다 — 본체 함수 교체 시 패치도 함께 옮겨야 한다.

## 튜토리얼 (1073–1192행)

- 5스텝 고정: ① 흐름 ② 프레임=쿨타임 ③ 빨간 마나/기본 회로 ④ 전투 조작 ⑤ 맵/별/덱.
- 카피는 `getTutorialCopy()`가 언어별로 하드코딩 반환 (치환 테이블을 안 거침).
- 시각 자료는 HTML 문자열 생성 (`tutorialBoardHtml`, `tutorialVisualHtml`).
- 자동 표시 조건: 언어 선택 완료 + `jesulkr_tutorial_seen_v2` 없음 + 저장된 술식 없음.
- 키보드: ←/→/Enter/Space 네비게이션, Esc 닫기.
