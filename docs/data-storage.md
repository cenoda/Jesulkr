# 데이터 모델 / localStorage

## localStorage 키 전체 목록 (697–712행)

| 키                                        | 내용                                        | 형식                           |
| ----------------------------------------- | ------------------------------------------- | ------------------------------ |
| `magic_design_game_slots_v2`              | 현재 술식 슬롯 5개                          | `(Spell\|null)[5]` JSON        |
| `magic_design_game_slots_v1`              | 슬롯 레거시 (읽기 전용 fallback)            | 〃                             |
| `magic_design_game_decks_v1`              | 덱 10개 × 5슬롯                             | `Spell[5][10]` JSON            |
| `magic_design_game_deck_names_v1`         | 덱 이름 10개 (최대 18자)                    | `string[10]` JSON              |
| `magic_design_game_key_bindings_v1`       | 슬롯 키 5개                                 | `Binding[5]` JSON              |
| `magic_design_game_control_bindings_v1`   | 공통 조작 키 8개                            | `{[actionId]: Binding}` JSON   |
| `magic_design_game_slot_auto_modes_v1`    | 슬롯별 자동 발사 ON/OFF                     | `boolean[5]` JSON              |
| `magic_design_game_auto_mana_reserve_v1`  | 자동 마나 보존값 (0~20)                     | 숫자 문자열                    |
| `magic_design_game_mana_bonus_enabled_v1` | 마나 보너스 토글 (기본 true)                | `"true"`/`"false"`             |
| `magic_design_game_selected_run_mode_v1`  | 선택된 기록 모드                            | `"assist"`/`"pure"`            |
| `magic_design_game_map_records_v3`        | 맵 최고 기록 (모드별)                       | Records JSON (아래)            |
| `magic_design_game_map_records_v2`        | 기록 레거시 v2 (읽기 fallback)              | `{[mapId]: {score,time}}`      |
| `magic_design_game_map_records_v1`        | 기록 레거시 v1 (로드 시 **삭제**됨, 2270행) | 〃                             |
| `magic_design_game_map_unlocks_star_v2`   | 맵 해금 상태                                | `{"1":bool,"2":bool,"3":bool}` |
| `jesulkr_tutorial_seen_v2`                | 튜토리얼 본 여부                            | `"seen"`                       |
| `jesulkr_language_v1`                     | 언어                                        | `"ko"`/`"en"`                  |

`clearAllStorage()`(2672행)는 위 키 전부 + 구버전 해금 키(`magic_design_game_map_unlocks_v1`)를
삭제하고 인메모리 상태를 리셋한 뒤 `location.reload()` 한다. 언어 설정까지 지워져 언어 게이트로 돌아간다.

## Spell (술식) 객체

저장 시(`saveSpellToSlot`, 2024–2032행) 생성되는 형태:

```jsonc
{
	"id": "spell_1718000000000", // "spell_" + Date.now()
	"name": "이름 없는 술식", // 최대 18자
	"width": 3,
	"height": 2, // 프레임 (1~11)
	"components": [
		/* Component[] */
	],
	// ↓ 아래는 모두 계산 결과의 캐시 (로드 시 재계산으로 덮어씀)
	"castTime": 6, // = width*height (틱)
	"manaCost": 4,
	"damage": 10,
	"aoeDamage": 0, // 분산 특수 데미지
	"breakdown": ["...", "..."] // 계산 근거 문자열 (UI 표시용)
}
```

### Component (부품)

```jsonc
{ "id": 3, "type": "oval", "x": 0, "y": 0, "w": 1, "h": 2, "rotation": 1 }
```

- `type`: `red | blueGen | wire | circle | oval | kernel | mixed2 | mixedCore`
- `x,y`는 좌상단 셀 좌표, `w,h`는 `dimensionsFor(type, rotation)`에서 파생.

### `normalizeSpell()` — 로드 시 검증/재계산 (2659–2671행)

localStorage 값을 **신뢰하지 않는다**. 로드할 때마다:

1. `type:"mana"` → `"red"` 레거시 변환, 알 수 없는 type 제거
2. 좌표 clamp, `w/h/rotation`은 `dimensionsFor`로 재파생
3. 겹치거나 프레임 밖인 부품은 순서대로 버림 (`canPlaceComponent` 재검증)
4. `calculateSpellStats()` 재실행 — `valid`가 아니면 슬롯 전체를 `null` 처리
5. 스탯 캐시 필드(castTime/manaCost/damage/aoeDamage/breakdown)를 재계산값으로 교체

→ 이전 시에도 이 함수만 유지하면 기존 사용자 저장 데이터와 밸런스 패치 호환이 보장된다.

## Records (맵 기록)

v3 형식 (`defaultRecords`, 2137행):

```jsonc
{
  "assist": { "1": {"score":0,"time":0}, "2": {...}, "3": {...} },
  "pure":   { "1": {...}, "2": {...}, "3": {...} }
}
```

- `normalizeRecordShape()`(2141–2162행)가 v1/v2 평면 형식(`{1:{score,time},...}`)을
  감지하면 `assist` 모드 기록으로 이관한다.
- 읽기 순서: v3 → v2 → v1 (`loadRecords`, 2163행). 쓰기는 항상 v3 키.
- 별 판정은 `max(assist.score, pure.score)` 기준 (`getMapProgressScore`).

## Binding (키 바인딩)

```jsonc
{ "code": "KeyD", "key": "d", "label": "D" } // label 최대 7자
```

- 슬롯 기본값: `Digit1`~`Digit5`. 공통 조작 기본값: `CONTROL_ACTIONS[].def` (736–745행)
  — 설계 토글 D, 일시정지 Space, 재시작 R, 맵 선택 M, 배속 Z/X/C/V.
- 매칭은 `code` 우선, 없으면 `key` 소문자 비교 (`sameBinding`, 2476행).
- Escape·CapsLock·수정자 단독 키는 바인딩 금지 (`eventToBinding`, 2464행).
- 슬롯 키와 공통 조작 키 사이에도 중복 금지 (`findBindingConflict`).

## 인메모리 상태 객체

### `game` (1029–1035행) — 단일 전역 상태

| 그룹        | 필드                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 화면/진행   | `state`, `battleStarted`, `returnStateAfterDesign`, `tutorialStep`                                                                                                                         |
| 전투 런타임 | `score`, `mana`, `baseHp`, `survival`, `monsters[]`, `casts[]`, `effects[]`, `cooldowns[5]`, `selectedTargetId`, `spawnTimer`, `nextBossAt`, `bossInterval`, `nextMonsterId`, `nextCastId` |
| 루프        | `lastTime`, `accumulator`, `battleSpeed`                                                                                                                                                   |
| 맵/기록     | `currentMap`, `activeRunMapId`, `activeRunMode`, `selectedRunMode`, `unlocks`, `records`                                                                                                   |
| 설정(영속)  | `slots[5]`, `decks`, `deckNames`, `slotAutoModes[5]`, `autoManaReserve`, `manaBonusEnabled`, `keyBindings`, `controlBindings`                                                              |
| 입력 임시   | `keyCaptureTarget`, `erasingDrag`, `placingDrag`, `lastDragPlaceKey`                                                                                                                       |

### `designer` (1037행)

```js
{ width:2, height:2, components:[], tool:"red", rotation:0, nextId:1, previewX:null, previewY:null }
```

### 런타임 전용 객체 (저장 안 됨)

- **Monster**: `{id, lane, x, y, hp, maxHp, speed, boss}` — `reached` 플래그는 틱 중 임시.
- **Cast**(투사체): `{id, spell(클론), targetId, slotIndex, remainingTicks, totalTicks}`
- **Effect**: `{type: "hit"|"kill"|"aoe"|"base", x, y, t, life, text}`
