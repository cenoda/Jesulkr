// EN replacement table - ported verbatim from Jesulkr_v1.5.html (lines 766-872).
// Longest-first ordering reduces partial-replacement conflicts.
/* eslint-disable */
const EN_REPLACEMENTS = [
	['마법 설계 게임', 'Jesulkr'],
	['점수', 'Score'],
	['마나', 'Mana'],
	['기지 HP', 'Base HP'],
	['생존', 'Survival'],
	['상태', 'State'],
	['맵', 'Map'],
	['전투 화면', 'Battle'],
	[
		'커스텀키: 술식 사용 / 클릭: 타겟 지정 / 발사시간 고정',
		'Custom keys: cast spells / click: target / fixed hit delay'
	],
	['메뉴', 'Menu'],
	['언어', 'Language'],
	['한국어', 'Korean'],
	['키 설정', 'Key Settings'],
	['설계 열기', 'Open Designer'],
	['일시정지', 'Pause'],
	['전투 재시작', 'Restart Battle'],
	['맵 선택', 'Map Select'],
	['배속', 'Speed'],
	['자동 마나 보존', 'Auto Mana Reserve'],
	[
		'자동 발사는 사용 후 마나가 이 값 미만이면 대기합니다. 기본값 0.',
		'Auto-cast waits if mana would fall below this value. Default 0.'
	],
	['술식 슬롯', 'Spell Slots'],
	['마나 / 일반 / 특수 / 쿨타임만 표시', 'Shows mana / normal / special / cooldown'],
	['술식 설계', 'Spell Designer'],
	[
		'도선은 맵 2에서 해금되고 연결된 마나를 전달함',
		'Wires unlock on Map 2 and transmit connected mana'
	],
	['전투 화면으로', 'To Battle'],
	['프레임 가로', 'Frame Width'],
	['세로', 'Height'],
	['회전: 가로', 'Rotate: Horizontal'],
	['회전: 세로', 'Rotate: Vertical'],
	['빨간 점 마나', 'Red Mana'],
	['파란 마나 생성기', 'Blue Mana Generator'],
	['도선', 'Wire'],
	['1칸 회로', '1-cell Circuit'],
	['2칸 타원', '2-cell Oval'],
	['2x2 핵', '2x2 Core'],
	['2칸 혼합', '2-cell Hybrid'],
	['9칸 혼합 핵', '9-cell Hybrid Core'],
	['지우개', 'Eraser'],
	['술식 이름', 'Spell Name'],
	['이름 없는 술식', 'Unnamed Spell'],
	['저장할 슬롯', 'Save Slot'],
	['슬롯에 저장', 'Save to Slot'],
	['덱 관리', 'Deck Manager'],
	['5개 슬롯 묶음 10개 저장', 'Save up to 10 decks of 5 slots'],
	['덱 이름', 'Deck Name'],
	['이름 저장', 'Save Name'],
	['현재 슬롯을 덱에 저장', 'Save Current Slots to Deck'],
	['덱 불러오기', 'Load Deck'],
	['덱 상태', 'Deck Status'],
	['기존 슬롯 불러오기', 'Load Existing Slot'],
	['설계 초기화', 'Clear Design'],
	['저장 데이터 전체 삭제', 'Delete All Save Data'],
	['전투 시작', 'Start Battle'],
	['맵 선택', 'Map Select'],
	['별 1개 이상이면 다음 맵 해금', 'Earn at least 1 star to unlock the next map'],
	['닫기', 'Close'],
	['테스트 해금 비밀번호', 'Test Unlock Password'],
	['모든 맵 해금', 'Unlock All Maps'],
	['기록 모드', 'Record Mode'],
	['자동 모드', 'Auto Mode'],
	['수동 모드', 'Manual Mode'],
	[
		'별/맵 해금 조건은 자동 모드 기록으로도 달성됩니다. 수동 모드 기록은 별도로 저장됩니다.',
		'Stars/map unlocks can be earned in Auto Mode. Manual Mode records are saved separately.'
	],
	['별 5개 → 초당 마나 10', '5 stars → mana regen 10/sec'],
	['현재', 'Current'],
	['적용 중', 'active'],
	['기본 침공', 'Basic Invasion'],
	['강화 침공', 'Reinforced Invasion'],
	['반복 보스', 'Repeating Boss'],
	['상태', 'Status'],
	['해금됨', 'Unlocked'],
	['잠김', 'Locked'],
	['최고 기록', 'Best Record'],
	['자동 모드 최고 기록', 'Auto Mode Best'],
	['수동 모드 최고 기록', 'Manual Mode Best'],
	['별 조건', 'Star Requirements'],
	['술식 필요', 'Spell Needed'],
	['쿨타임', 'Cooldown'],
	['일반 데미지', 'Normal Damage'],
	['특수 데미지', 'Special Damage'],
	['일반', 'Normal'],
	['특수', 'Special'],
	['분산', 'Scatter'],
	['저장 가능', 'Can Save'],
	['저장 불가', 'Cannot Save'],
	['파란 마나', 'Blue Mana'],
	['비활성', 'inactive'],
	['활성', 'active'],
	['회로가 없습니다.', 'No circuits.'],
	['총 일반 데미지', 'Total normal damage'],
	['대기 중', 'Ready'],
	['설계 중', 'Designing'],
	['전투 중', 'Fighting'],
	['게임 오버', 'Game Over'],
	['발사 방식', 'Cast Mode'],
	['자동', 'Auto'],
	['수동', 'Manual'],
	['이 슬롯에는 술식이 없습니다.', 'This slot has no spell.'],
	['마나 부족', 'Not enough mana'],
	['대상 없음', 'No target'],
	['전투 중에만 술식을 사용할 수 있습니다.', 'Spells can be cast only during battle.'],
	['아직 전개 중입니다.', 'Still on cooldown.'],
	['언어를 선택하세요.', 'Select your language.'],
	['처음 선택한 언어는 이 브라우저에 저장됩니다.', 'Your language choice is saved in this browser.']
].sort((a, b) => b[0].length - a[0].length);

EN_REPLACEMENTS.push(
	...[
		['전투 속도', 'Battle Speed'],
		['1배속', '1x'],
		['2배속', '2x'],
		['4배속', '4x'],
		['8배속', '8x'],
		['배', 'x'],
		[
			'자동 발사는 사용 후 마나가 이 값보다 낮아지면 대기합니다.',
			'Auto-cast waits if mana would fall below this value after casting.'
		],
		['덱 선택', 'Deck Select'],
		[
			'몬스터 HP가 1~20 사이로 등장합니다. 별 조건: 15,000 / 20,000 / 25,000점.',
			'Monsters appear with HP 1-20. Star goals: 15,000 / 20,000 / 25,000 pts.'
		],
		// 별 조건 수치는 STAR_THRESHOLDS[2]에 맞게 수정됨 (레거시 desc 오기 정정)
		[
			'몬스터 HP가 1~50 사이로 등장합니다. 별 조건: 55,000 / 65,000 / 75,000점. 파란 마나 생성기, 도선, 2칸 혼합 회로가 해금됩니다.',
			'Monsters appear with HP 1-50. Star goals: 55,000 / 65,000 / 75,000 pts. Unlocks Blue Mana Generator, Wire, and 2-cell Hybrid Circuit.'
		],
		[
			'HP 1~20 몬스터와 HP 500 보스가 반복 등장합니다. 별 조건: 60,000 / 70,000 / 80,000점. 9칸 혼합 핵이 해금됩니다.',
			'HP 1-20 monsters and a recurring HP 500 boss appear. Star goals: 60,000 / 70,000 / 80,000 pts. Unlocks the 9-cell Hybrid Core.'
		],
		['전투 화면과 설계 화면을 전환', 'Switch between the battle screen and the designer'],
		['전투 중 정지/재개', 'Pause/resume during battle'],
		['현재 선택된 맵으로 바로 재시작', 'Restart immediately on the selected map'],
		['맵 선택창 열기', 'Open the map selection window'],
		['전투 배속을 1배로 변경', 'Set battle speed to 1x'],
		['전투 배속을 2배로 변경', 'Set battle speed to 2x'],
		['전투 배속을 4배로 변경', 'Set battle speed to 4x'],
		['전투 배속을 8배로 변경', 'Set battle speed to 8x'],
		[
			'기본 마나 소스입니다. 배치 1개당 마나 비용 +1. 기존 빨간 회로와 혼합 회로가 읽을 수 있습니다.',
			'A basic mana source. Each placed red mana adds +1 mana cost. Red circuits and hybrid circuits can read it.'
		],
		[
			'빨간 마나와 직접 인접하거나 도선으로 연결되어야 작동합니다. 작동하면 추가 마나 2를 쓰고 파란 마나 1개를 제공합니다.',
			'Works only when directly adjacent to red mana or connected by wires. When active, it spends +2 extra mana and provides 1 blue mana.'
		],
		[
			'맵 2에서 해금됩니다. 마나를 먼 회로에 연결합니다. 같은 도선망에 연결된 마나는 회로에 인접한 마나처럼 계산됩니다. 자체 비용과 일반 데미지는 없습니다.',
			'Unlocks on Map 2. Connects distant mana to circuits. Mana on the same wire network counts as adjacent to the circuit. It has no cost and deals no normal damage.'
		],
		[
			'연결된 빨간 마나를 일반 데미지로 바꿉니다. 일반 데미지가 1 이상 나오는 작동 중 상태일 때만 9칸 혼합 핵의 조건 부품으로 인정됩니다.',
			'Converts connected red mana into normal damage. It counts as a condition for the 9-cell Hybrid Core only while active, meaning it deals at least 1 normal damage.'
		],
		[
			'기존 빨간 2칸 회로입니다. 연결된 빨간 마나 2개 묶음마다 일반 데미지 5를 냅니다.',
			'A standard red 2-cell circuit. Deals 5 normal damage for each bundle of 2 connected red mana.'
		],
		[
			'기존 빨간 2x2 핵입니다. 연결된 빨간 마나 3개 묶음마다 일반 데미지 12를 냅니다.',
			'A standard red 2x2 core. Deals 12 normal damage for each bundle of 3 connected red mana.'
		],
		[
			'빨간 마나와 파란 마나를 한 쌍으로 묶어 고효율 일반 데미지를 냅니다.',
			'Pairs red mana and blue mana to produce high-efficiency normal damage.'
		],
		[
			'3x3 고위 회로입니다. 빨간 마나 1개, 파란 마나 2개, 작동 중인 1칸 회로 1개가 한 묶음입니다. 묶음마다 일반 데미지 60과 특수 데미지 분산 3을 줍니다. 분산은 기지에 가까운 적 최대 3개에게 각각 피해를 주는 방식입니다.',
			'An advanced 3x3 circuit. One bundle requires 1 red mana, 2 blue mana, and 1 active 1-cell circuit. Each bundle gives 60 normal damage and special damage Scatter 3. Scatter hits up to 3 enemies closest to the base.'
		],
		[
			'클릭하거나 드래그한 칸의 부품을 제거합니다. 지우개가 아니어도 설계판에서 우클릭하면 즉시 삭제됩니다.',
			'Removes parts on clicked or dragged cells. Right-click on the board also deletes immediately, even without the eraser.'
		],
		['비용 +1', 'Cost +1'],
		[
			'연결 빨간 마나 ≥ 1 → 파란 마나 1개, 비용 +2',
			'connected red mana ≥ 1 → 1 blue mana, cost +2'
		],
		['연결 전달', 'Transmit connection'],
		['제거', 'Remove'],
		['연결 빨간 마나 수 × 1', 'connected red mana × 1'],
		['floor(빨간 마나 / 2) × 5', 'floor(red mana / 2) × 5'],
		['floor(빨간 마나 / 3) × 12', 'floor(red mana / 3) × 12'],
		['min(빨간 마나, 파란 마나) × 8', 'min(red mana, blue mana) × 8'],
		[
			'min(빨강 마나, floor(파란 마나 / 2), 인접 활성 1칸 회로 수) × (일반 60 + 분산 3)',
			'min(red mana, floor(blue mana / 2), adjacent active 1-cell circuits) × (normal 60 + Scatter 3)'
		],
		[
			'맵은 볼 수 있지만 전투 시작에는 저장된 술식이 필요합니다.',
			'You can view maps, but you need a saved spell to start battle.'
		],
		['비밀번호가 틀렸습니다.', 'Wrong password.'],
		['테스트 모드: 모든 맵과 별 9개 해금', 'Test mode: all maps and 9 stars unlocked.'],
		['저장된 술식이 필요합니다.', 'A saved spell is required.'],
		['전투 화면에서 재시작할 수 있습니다.', 'Restart is available from the battle screen.'],
		[
			'술식을 하나 이상 저장해야 전투를 시작할 수 있습니다.',
			'Save at least one spell before starting battle.'
		],
		['전투 재개', 'Battle resumed'],
		['보스 돌파', 'Boss breach'],
		['기지 피해', 'Base damage'],
		['HP 500 보스 등장', 'HP 500 boss appeared'],
		['타겟 지정: HP ', 'Target selected: HP '],
		['이 술식은 맵 ', 'This spell requires Map '],
		[' 해금 후 사용할 수 있습니다.', ' to be unlocked.'],
		['아직 쿨타임입니다.', 'Still on cooldown.'],
		[
			'맵 선택으로 전투를 시작하거나 설계 열기로 술식을 수정하세요.',
			'Start battle from Map Select, or open the Designer to edit spells.'
		],
		['술식을 설계하고 슬롯에 저장하세요.', 'Design a spell and save it to a slot.'],
		['로 전투를 재개합니다.', ' to resume battle.'],
		['전투 재시작 버튼으로 다시 시작합니다.', 'Use Restart Battle to start again.'],
		[
			'전투 중에는 슬롯 클릭으로 설계 화면을 열지 않습니다.',
			'Clicking slots during battle does not open the designer.'
		],
		['클릭하면 설계 화면으로 불러옵니다.', 'Click to load into the designer.'],
		['설계 화면에서 직접 만든 술식을 저장하세요.', 'Save a spell you made in the designer.'],
		['수동 모드에서는 자동 발사를 사용할 수 없습니다.', 'Auto-cast is disabled in Manual Mode.'],
		['이 부품은 아직 해금되지 않았습니다.', 'This part is not unlocked yet.'],
		['그 위치에는 배치할 수 없습니다.', 'Cannot place there.'],
		['가로 배치', 'Horizontal placement'],
		['세로 배치', 'Vertical placement'],
		['프레임 밖 부품을 제거했습니다.', 'Removed parts outside the frame.'],
		['해금 필요', 'Requires unlock'],
		['해금되지 않은 부품: ', 'Locked parts: '],
		['아직 해금되지 않은 부품이 있습니다: ', 'Some parts are not unlocked yet: '],
		['유효한 술식이 아닙니다.', 'This spell is not valid.'],
		['파란 마나 생성기 ', 'Blue Mana Generator '],
		[': 연결 빨간 마나 ', ': connected red mana '],
		['개 → 활성, 비용 +2', ' → active, cost +2'],
		[': 연결 빨간 마나 없음 → 비활성', ': no connected red mana → inactive'],
		['빨간 ', 'red '],
		['빨강 ', 'red '],
		[', 파란 ', ', blue '],
		[', floor(파란 ', ', floor(blue '],
		['파랑추가', 'blue extra'],
		['인접 활성 1칸 회로 ', 'adjacent active 1-cell circuits '],
		['비활성 1칸 회로 ', 'inactive 1-cell circuits '],
		['개 제외', ' excluded'],
		['개 × 1', ' × 1'],
		['묶음 × 5', ' bundles × 5'],
		['묶음 × 12', ' bundles × 12'],
		['쌍 × 8', ' pairs × 8'],
		['묶음 × (일반 60 + 분산 3)', ' bundles × (normal 60 + Scatter 3)'],
		['특수 데미지: 분산 ', 'Special Damage: Scatter '],
		[' (기지에 가까운 적 최대 ', ' (up to '],
		['개)', ' enemies)'],
		['총 일반 데미지: ', 'Total Normal Damage: '],
		['덱 선택', 'Deck Select'],
		['덱 이름을 저장했습니다.', 'Deck name saved.'],
		['현재 5개 슬롯을 ', 'Current 5 slots saved to '],
		['에 저장했습니다.', '.'],
		['이 덱은 비어 있습니다.', 'This deck is empty.'],
		['을 현재 슬롯에 불러왔습니다.', ' loaded into current slots.'],
		['/5 저장됨 · 현재 슬롯: ', '/5 saved · current slots: '],
		['기본 해금', 'Unlocked by default'],
		['맵 1에서 별 1개 이상', 'Earn at least 1 star on Map 1'],
		['맵 2에서 별 1개 이상', 'Earn at least 1 star on Map 2'],
		['맵 2 해금!', 'Map 2 unlocked!'],
		['맵 3 해금!', 'Map 3 unlocked!'],
		['별 획득! ★ ', 'Star earned! ★ '],
		['별 5개 달성: 초당 마나 ', '5 stars reached: mana regen '],
		[
			'저장된 술식, 덱, 맵 해금 진행도를 모두 삭제할까요?',
			'Delete all saved spells, decks, and map unlock progress?'
		],
		['저장 데이터를 초기화했습니다.', 'Save data reset.'],
		['입력...', 'Press key...'],
		['클릭 후 새 단축키를 누르세요.', 'Click, then press a new shortcut.'],
		['에 지정할 키를 누르세요. Esc로 취소', '. Press a key to assign. Esc cancels.'],
		['키 설정 취소', 'Key assignment cancelled'],
		['이 키는 사용할 수 없습니다.', 'This key cannot be used.'],
		['이미 ', 'Already used by '],
		['에서 사용 중입니다.', '.'],
		['모든 키를 기본값으로 초기화했습니다.', 'All keys reset to defaults.'],
		['공통 조작 / 배속', 'Common Controls / Speed'],
		['전투 중 해당 슬롯 술식 사용', 'Use this spell slot during battle'],
		['모든 키 기본값으로', 'Reset All Keys'],
		['없음', 'None'],
		['비어 있음', 'Empty'],
		['미적용', 'inactive'],
		['적용 중', 'active'],
		['저장 가능', 'Can Save'],
		['저장 불가', 'Cannot Save'],
		['회로가 없습니다.', 'No circuits.'],
		['시작', 'Start'],
		['닫기', 'Close'],
		['잠김', 'Locked'],
		['해금됨', 'Unlocked'],
		['비용', 'cost'],
		['연결', 'connected'],
		['부품', 'part'],
		['설계판', 'designer board'],
		['우클릭', 'right-click'],
		['클릭', 'click'],
		['드래그', 'drag']
	]
);
EN_REPLACEMENTS.sort((a, b) => b[0].length - a[0].length);
EN_REPLACEMENTS.push(
	...[
		[
			'빨간 점은 기본 마나입니다. 파란 마나 생성기는 빨간 마나와 연결되어야 작동하고 추가 마나 2를 씁니다.',
			'Red mana is the basic mana source. Blue Mana Generators must be connected to red mana and spend +2 extra mana when active.'
		],
		[
			'도선은 맵 2에서 해금됩니다. 멀리 있는 마나를 회로에 연결하고, 연결된 마나는 인접 마나처럼 계산됩니다.',
			'Wires unlock on Map 2. They connect distant mana to circuits, and connected mana counts like adjacent mana.'
		],
		[
			'2칸 혼합 회로는 빨강+파랑 한 쌍당 일반 데미지 8, 9칸 혼합 핵은 빨강 1개+파랑 2개+작동 중인 1칸 회로 1개 묶음마다 일반 데미지 60과 특수 데미지 분산 3을 줍니다. 분산은 기지에 가까운 적 최대 3개에게 각각 피해를 주는 방식입니다.',
			'A 2-cell Hybrid Circuit deals 8 Normal Damage per red+blue pair. A 9-cell Hybrid Core uses bundles of red 1 + blue 2 + active 1-cell circuit 1; each bundle gives Normal Damage 60 and Special Damage Scatter 3. Scatter hits up to 3 enemies closest to the base.'
		],
		[
			'배치 팁: 마우스를 누른 채 움직이면 선택한 부품을 연속 배치합니다. 우클릭하면 해당 칸 부품을 즉시 삭제하고, 지우개는 드래그 삭제가 됩니다. 설계판 위에서 마우스 휠을 굴리면 가로/세로가 바뀝니다. 단축키는 키 설정 메뉴에서 바꿀 수 있습니다.',
			'Placement tip: hold the mouse button and move to place the selected part repeatedly. Right-click deletes the part under the cursor. The Eraser can delete by dragging. Use the mouse wheel on the designer board to switch horizontal/vertical orientation. Shortcuts can be changed in the Key Settings menu.'
		],
		['저장할 슬롯', 'Save Slot'],
		['1번 슬롯', 'Slot 1'],
		['2번 슬롯', 'Slot 2'],
		['3번 슬롯', 'Slot 3'],
		['4번 슬롯', 'Slot 4'],
		['5번 슬롯', 'Slot 5'],

		['쿨타임 종료 시 즉시 발사', 'Cast immediately when cooldown ends'],
		['로 전투 시작', ' - Start Battle'],
		['번 슬롯을 불러왔습니다.', ' slot loaded.'],
		['번 슬롯에 저장했습니다.', ' slot saved.'],
		['번 슬롯:', 'Slot '],
		['배속 단축키:', 'Speed shortcuts:'],
		['단축키', 'shortcut'],
		['발사', 'Hit'],
		['쿨', 'Cooldown'],
		['덱 ', 'Deck '],
		['슬롯 ', 'Slot '],
		['/9<br><span>별 ', '/9<br><span>Stars '],
		['개 → 초당 마나 ', ' stars → mana regen '],
		['점', ' pts'],
		['틱', ' ticks'],
		['초', 's'],
		['분', 'm'],
		[' 키:', ' key:'],
		['번', '']
	]
);
EN_REPLACEMENTS.push(
	...[
		['마나 보너스 ON', 'Mana Bonus ON'],
		['마나 보너스 OFF', 'Mana Bonus OFF'],
		['마나 보너스 잠김', 'Mana Bonus Locked'],
		['마나 보너스', 'Mana Bonus'],
		[
			'별 5개 이상부터 마나 보너스를 사용할 수 있습니다.',
			'Mana bonus is available after earning at least 5 stars.'
		],
		['초당 마나 +4 보너스', '+4 mana/sec bonus'],
		['미해금', 'Locked'],
		['ON', 'ON'],
		['OFF', 'OFF'],
		['튜토리얼', 'Tutorial'],
		['Jesulkr 튜토리얼', 'Jesulkr Tutorial'],
		[
			'술식을 만들고, 슬롯에 저장하고, 전투에서 사용하는 흐름을 빠르게 익혀보세요.',
			'Learn how to build spells, save them to slots, and use them in battle.'
		],
		['이전', 'Previous'],
		['다음', 'Next']
	]
);
EN_REPLACEMENTS.sort((a, b) => b[0].length - a[0].length);

export { EN_REPLACEMENTS };
