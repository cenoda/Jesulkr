# 함수 카탈로그 (시스템별)

라인 번호는 `Jesulkr_v1.5.html` 기준. ★ = 다른 시스템에서 많이 호출되는 핵심 함수.

## i18n / 언어

| 함수                           | 라인      | 설명                                                   |
| ------------------------------ | --------- | ------------------------------------------------------ |
| `loadLanguage` / `setLanguage` | 875 / 879 | 언어 로드·변경 (변경 시 전체 UI 재렌더, `reload` 옵션) |
| `initLanguageGate`             | 901       | 첫 방문 언어 선택 모달 게이트                          |
| `translateForLang` ★           | 930       | 한→영 치환 (테이블 + 정규식). ko면 그대로 반환         |
| `refreshLocalizedStaticPieces` | 953       | help 문단/슬롯 옵션 등 정적 마크업 교체                |
| `applyLanguage`                | 977       | TreeWalker로 DOM 텍스트/placeholder/title 일괄 번역    |
| `startTranslationObserver`     | 1000      | MutationObserver 자동 재번역                           |

## 초기화 / 메뉴 / 튜토리얼

| 함수                                                                 | 라인        | 설명                             |
| -------------------------------------------------------------------- | ----------- | -------------------------------- |
| `init` ★                                                             | 1051        | 진입점 (2857행에서 호출)         |
| `isMobileLayout` / `shouldUseMobileLayout` / `updateMobileLayout`    | 1040–1050   | 모바일 판정 + body 클래스        |
| `buildFrameSelectors`                                                | 1064        | 프레임 W/H 셀렉트 1~11 옵션 생성 |
| `openMainMenu` / `closeMainMenu` / `toggleMainMenu`                  | 919–929     | 우상단 메뉴                      |
| `getTutorialCopy`                                                    | 1073        | 언어별 튜토리얼 5스텝 카피       |
| `tutorialBoardHtml` / `tutorialVisualHtml`                           | 1102 / 1119 | 튜토리얼 시각 자료 HTML 생성     |
| `openTutorial` / `closeTutorial` / `moveTutorial` / `renderTutorial` | 1147–1186   | 튜토리얼 네비게이션              |
| `maybeAutoShowTutorial`                                              | 1187        | 첫 방문 자동 표시                |

## 이벤트 / 루프 / 상태

| 함수                                 | 라인        | 설명                                               |
| ------------------------------------ | ----------- | -------------------------------------------------- |
| `setupEvents` ★                      | 1194        | 전체 이벤트 바인딩 (모바일 패치가 래핑)            |
| `onKeyDown` ★                        | 1251        | 키 입력 라우팅 (모달 우선순위 → 슬롯 키 → 조작 키) |
| `loop` ★                             | 1311        | rAF + accumulator 고정 틱 루프                     |
| `fixedTick`                          | 1319        | battle 상태일 때만 `updateBattleTick`              |
| `setState` ★                         | 1320        | 유일한 화면 상태 전환 진입점 (모바일 패치가 래핑)  |
| `openDesigner` / `closeDesigner`     | 1330 / 1334 | 설계 화면 전환 (+복귀 상태 기억)                   |
| `stateLabel` / `updateHud` / `toast` | 1339–1352   | HUD 텍스트, 토스트                                 |

## 전투 흐름 / 맵 선택

| 함수                                                                  | 라인      | 설명                                           |
| --------------------------------------------------------------------- | --------- | ---------------------------------------------- |
| `freshBattle`                                                         | 1354      | 전투 런타임 초기화, `activeRunMapId/Mode` 고정 |
| `openMapSelect` / `closeMapSelect` / `renderMapCards`                 | 1366–1408 | 맵 선택 모달 (카드·기록·별 표시)               |
| `setSelectedRunMode` / `loadSelectedRunMode` / `renderRunModeButtons` | 1409–1428 | assist/pure 모드                               |
| `tryUnlockAllMaps`                                                    | 1429      | 치트 "1111"                                    |
| `restartCurrentBattle` / `startBattle` / `togglePause`                | 1456–1495 | 전투 시작/재시작/일시정지                      |
| `hasSavedSpell` / `hasSavedDeck` / `updateStartBattleButton`          | 1496–1498 | 시작 가능 조건                                 |
| `setBattleSpeed`                                                      | 1499      | 배속 1/2/4/8                                   |
| `runControlAction`                                                    | 1465      | 공통 조작 키 디스패치                          |

## 전투 엔진 (캔버스)

| 함수                                 | 라인        | 설명                                                  |
| ------------------------------------ | ----------- | ----------------------------------------------------- |
| `updateBattleTick` ★                 | 1505        | 틱당 마나/쿨다운/스폰/이동/명중/게임오버              |
| `spawnMonster`                       | 1550        | 몬스터/보스 생성                                      |
| `onCanvasClick`                      | 1557        | 클릭 타겟 지정 (반경 판정)                            |
| `getAutoTarget` / `getCurrentTarget` | 1563 / 1564 | 기지 최근접 자동 타겟                                 |
| `castSlot` / `tryCastSlot` ★         | 1565 / 1568 | 발사 조건 검사 + 캐스트 등록                          |
| `updateAutoSlots`                    | 1587        | 자동 발사 (pure 모드 차단, 마나 보존)                 |
| `resolveCast` ★                      | 1596        | 명중: 일반+분산 데미지, 점수, 해금 검사               |
| `renderBattle` ★                     | 1630        | 캔버스 전체 렌더 (레인/투사체/몬스터/이펙트/오버레이) |
| `updateCooldownBars`                 | 1663        | 슬롯 쿨다운 바 width 갱신 (매 프레임)                 |

## 슬롯 UI

| 함수                                      | 라인        | 설명                                    |
| ----------------------------------------- | ----------- | --------------------------------------- |
| `renderSlots` ★                           | 1670        | 슬롯 카드 5개 재생성 (모드별 동작 분기) |
| `onSlotPanelClick` / `toggleSlotAuto`     | 1694 / 1700 | 자동 발사 토글 (캡처 단계)              |
| `createPreview`                           | 1712        | 술식 미니 미리보기 DOM                  |
| `renderLoadButtons` / `loadSpellFromSlot` | 1718 / 1719 | 슬롯 → 설계기 불러오기                  |
| `formatSpecialDamage`                     | 1665        | "분산 N" / "없음" 표기                  |

## 설계기 (Designer)

| 함수                                                                               | 라인        | 설명                                                  |
| ---------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------- |
| `renderDesigner` ★                                                                 | 1721        | 설계판 전체 재렌더 (모바일 패치가 래핑)               |
| `boardSize` / `pos` / `pieceSize`                                                  | 1730        | 픽셀 좌표 계산 (CELL=58, GAP=4)                       |
| `setupToolButtons` / `toolIconSvg`                                                 | 1731 / 1741 | 도구 버튼 SVG 아이콘 주입                             |
| `requiredMapForTool` / `isToolUnlocked` / `ensureUnlockedTool`                     | 1760–1784   | 부품 해금                                             |
| `getLockedToolNamesFromComponents` / `getSpellRequiredMap`                         | 1766 / 1774 | 술식 단위 해금 검사                                   |
| `renderToolState`                                                                  | 1785        | 도구 활성/잠금 + 설명 패널                            |
| `updatePlacementPreview` / `clearPlacementPreview` / `renderPlacementGhost`        | 1805–1853   | 배치 고스트 미리보기                                  |
| `onDesignBoardMouseDown` / `onDesignBoardMouseMove`                                | 1856 / 1883 | 클릭/드래그 배치, 우클릭 삭제, 지우개 드래그          |
| `placeComponentAtPointer` / `eraseAtPointer` / `eraseCellAt`                       | 1896–1927   | 배치/삭제 실행                                        |
| `onDesignWheel` / `rotateTool`                                                     | 1928 / 2001 | 휠/버튼 회전 (가로↔세로)                              |
| `getBoardLocalFromPointer` / `getBoardGridCoordFromPointer` / `gridCoordFromLocal` | 1934–1977   | 포인터 → fractional 격자 좌표 (GAP 보정, 스케일 보정) |
| `createComponentFromGridCoord`                                                     | 1978        | 마우스를 부품 **중심**으로 보고 top-left 산출         |
| `dimensionsFor` / `canPlaceComponent` / `componentsOverlap` / `componentAt`        | 1991–1999   | 크기/충돌 판정                                        |
| `trimComponentsToFrame` / `clearDesigner`                                          | 2002 / 2003 | 프레임 축소 시 정리 / 초기화                          |
| `renderDesignerStats`                                                              | 2004        | 스탯 박스 (DPM/DPT 포함) + 저장 가능 판정             |
| `saveSpellToSlot`                                                                  | 2024        | 검증 후 슬롯 저장                                     |

## 술식 계산 (순수 로직 — DOM 의존 없음)

| 함수                                            | 라인        | 설명                                               |
| ----------------------------------------------- | ----------- | -------------------------------------------------- |
| `calculateSpellStats` ★                         | 2036        | 비용/쿨타임/일반·특수 데미지/유효성/breakdown 산출 |
| `buildConnectionGraph` ★                        | 2079        | 도선 BFS 네트워크 + 부품↔네트워크 매핑             |
| `getConnectedComponents` ★                      | 2107        | 직접 인접 + 도선망 연결 부품 수집                  |
| `getDirectNeighborComponents` / `neighborCells` | 2122 / 2134 | 4방향 인접                                         |

## 기록 / 별 / 해금 / 마나 보너스

| 함수                                                            | 라인      | 설명                                      |
| --------------------------------------------------------------- | --------- | ----------------------------------------- |
| `emptyRecord` / `defaultRecords` / `normalizeRecordShape`       | 2136–2162 | 기록 형식 + v1/v2→v3 이관                 |
| `loadRecords` / `saveRecords` / `getMapRecord` / `setMapRecord` | 2163–2180 | 기록 IO                                   |
| `getMapProgressScore` / `getMapProgressTime`                    | 2181–2189 | 모드 통합 최고 기록                       |
| `getMapStars` / `getTotalStars`                                 | 2190–2207 | 별 계산 (진행 중 점수 임시 반영)          |
| `loadManaBonusEnabled` ~ `toggleManaBonus`                      | 2208–2225 | 마나 보너스 (별 5개 조건)                 |
| `renderStars` / `renderMapStarSummary`                          | 2226–2243 | ★ 표시                                    |
| `recordCurrentRun` ★                                            | 2244      | 최고 기록 갱신 (activeRun 기준만)         |
| `formatTime`                                                    | 2261      | 초 → "N분 N초"                            |
| `defaultUnlocks` ~ `getUnlockText`                              | 2268–2293 | 맵 해금 상태                              |
| `checkMapUnlocks` ★                                             | 2294      | 처치 시 해금/별/보너스 변화 감지 + 토스트 |

## 덱

| 함수                                                          | 라인      | 설명                              |
| ------------------------------------------------------------- | --------- | --------------------------------- |
| `emptyDeck` / `createEmptyDecks` / `createDefaultDeckNames`   | 2307–2309 | 기본값                            |
| `loadDecks` / `loadDeckNames` / `saveDecks` / `saveDeckNames` | 2310–2341 | IO (구형 `{slots:[]}` 형식 호환)  |
| `getDeckName` / `getDeckDisplayName` / `buildDeckSelector`    | 2342–2359 | 이름 표시 (영어 모드 기본명 변환) |
| `renderDeckNameInput` / `renderDeckStatus` / `saveDeckName`   | 2360–2383 | 이름 편집                         |
| `saveCurrentSlotsToDeck` / `loadSelectedDeckToSlots`          | 2384–2405 | 슬롯 ↔ 덱 복사                    |

## 키 바인딩

| 함수                                                                        | 라인      | 설명                                   |
| --------------------------------------------------------------------------- | --------- | -------------------------------------- |
| `defaultKeyBindings` / `defaultControlBindings`                             | 2408–2415 | 기본 키 (1~5 / D,Space,R,M,Z,X,C,V)    |
| `loadKeyBindings` / `loadControlBindings` / `normalizeKeyBinding` / `save*` | 2416–2449 | IO + 검증                              |
| `formatKeyLabel` / `eventToBinding`                                         | 2450–2467 | 표시 라벨, 금지 키 필터                |
| `getSlotKeyLabel` / `getControlKeyLabel` / `sameBinding`                    | 2468–2481 | 매칭                                   |
| `getSlotIndexForEvent` / `getControlActionForEvent`                         | 2482–2491 | keydown → 슬롯/액션                    |
| `bindingNameForTarget` ~ `findBindingConflict`                              | 2492–2519 | 대상 추상화 (slot/control) + 충돌 검사 |
| `openKeySettings` ~ `renderControlButtonLabels`                             | 2520–2588 | 설정 모달 UI                           |
| `startCaptureKey` / `handleKeyCapture` / `resetKeyBindings`                 | 2589–2627 | 키 캡처 플로우                         |

## 저장 / 유틸 / 패치

| 함수                                                                    | 라인        | 설명                                                            |
| ----------------------------------------------------------------------- | ----------- | --------------------------------------------------------------- |
| `loadAutoManaReserve` / `saveAutoManaReserve` / `updateAutoManaReserve` | 2630–2641   | 자동 마나 보존값                                                |
| `loadSlotAutoModes` / `saveSlotAutoModes`                               | 2643–2651   | 슬롯 자동 모드                                                  |
| `saveSlots` / `loadSlots`                                               | 2653–2657   | 슬롯 IO (v1 fallback)                                           |
| `normalizeType` / `normalizeSpell` ★                                    | 2658 / 2659 | 로드 검증·재계산 ([data-storage.md](data-storage.md) 참조)      |
| `clearAllStorage`                                                       | 2672        | 전체 초기화 + reload                                            |
| `clampInt` / `clone` / `escapeHtml`                                     | 2748–2750   | 유틸 (clone은 JSON 방식)                                        |
| 모바일 패치 IIFE                                                        | 2757–2854   | `applyMobileDesignerScale`, 터치→마우스 변환, 4개 함수 몽키패칭 |
