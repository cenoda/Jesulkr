// 튜토리얼 카피/시각 자료 — Jesulkr_v1.5.html 1073–1145행 이식.
// 카피는 언어별 하드코딩이라 치환 테이블을 거치지 않는다 (레거시와 동일).
export const TUTORIAL_STEP_COUNT = 5;

export interface TutorialStep {
	title: string;
	body: string;
	bullets: string[];
	formula: string;
	visual: string;
}

export interface TutorialCopy {
	title: string;
	sub: string;
	prev: string;
	next: string;
	done: string;
	close: string;
	steps: TutorialStep[];
}

export function getTutorialCopy(en: boolean): TutorialCopy {
	if (en) {
		return {
			title: 'Jesulkr Tutorial',
			sub: 'Learn the basic loop: design a spell, save it, then use it in battle.',
			prev: 'Previous',
			next: 'Next',
			done: 'Done',
			close: 'Close',
			steps: [
				{
					title: '1. Build first, then fight',
					body: 'Jesulkr starts in the Spell Designer. Place mana and circuits on the grid, check the calculated mana/cooldown/damage, then save the spell to a slot.',
					bullets: [
						'You need at least one saved spell to start battle.',
						'Slots can be cast manually or switched to Auto Mode during battle.',
						'Decks save a full set of 5 slots.'
					],
					formula: 'Design → Save Slot → Select Map → Battle',
					visual: 'flow'
				},
				{
					title: '2. Frame size = cooldown',
					body: 'The frame width × height becomes the spell cooldown. Empty cells inside the frame still count, so larger spells can be stronger but fire less often.',
					bullets: ['2×2 = 4 ticks', '5×5 = 25 ticks', '11×11 = 121 ticks'],
					formula: 'cooldown = width × height\nhit delay = fixed 4 ticks',
					visual: 'frame'
				},
				{
					title: '3. Red mana and basic circuits',
					body: 'Red mana is the basic source. Red circuits read connected red mana and create Normal Damage. The example uses one 3×2 frame: two red mana power two 2-cell ovals for 10 damage.',
					bullets: [
						'Red Mana: mana cost +1',
						'2-cell Oval: floor(red / 2) × 5',
						'In the example, each oval reads the same 2 red mana.',
						'5 + 5 = 10 Normal Damage'
					],
					formula: '3×2 frame\n2 red mana + 2 vertical ovals = 10 damage',
					visual: 'basic'
				},
				{
					title: '4. Battle controls',
					body: 'In battle, select a target and cast spells from slots. On mobile, tap spell slots. On PC, use your key bindings.',
					bullets: [
						'Click/tap a monster to target it.',
						'Manual casts ignore Auto Mana Reserve.',
						'Auto slots fire when cooldown ends if mana would not fall below the reserve value.'
					],
					formula:
						'Auto Mana Reserve 10\nCurrent mana 12, spell cost 3 → waits\nCurrent mana 12, spell cost 2 → fires',
					visual: 'combat'
				},
				{
					title: '5. Maps, stars, and decks',
					body: 'Each map has 3 score goals. Stars unlock later maps and the mana regen bonus. Save different 5-slot builds into Decks and load the right deck for each map.',
					bullets: [
						'Map 1 unlocks Map 2 with 1 star.',
						'Map 2 unlocks Map 3 with 1 star.',
						'5 total stars unlock a +4 mana/sec bonus, which can be toggled on/off.'
					],
					formula: 'Deck = 5 saved spell slots\nStars = progression + mana bonus',
					visual: 'deck'
				}
			]
		};
	}
	return {
		title: 'Jesulkr 튜토리얼',
		sub: '술식을 만들고, 슬롯에 저장하고, 전투에서 사용하는 기본 흐름을 빠르게 익혀보세요.',
		prev: '이전',
		next: '다음',
		done: '완료',
		close: '닫기',
		steps: [
			{
				title: '1. 먼저 설계하고, 그 다음 전투',
				body: 'Jesulkr는 술식 설계에서 시작합니다. 격자에 마나와 회로를 배치하고, 계산된 마나/쿨타임/데미지를 확인한 뒤 슬롯에 저장하세요.',
				bullets: [
					'저장된 술식이 최소 1개 있어야 전투를 시작할 수 있습니다.',
					'전투 중 슬롯은 수동으로 쓰거나 자동 모드로 바꿀 수 있습니다.',
					'덱은 5개 슬롯 한 묶음을 저장합니다.'
				],
				formula: '설계 → 슬롯 저장 → 맵 선택 → 전투',
				visual: 'flow'
			},
			{
				title: '2. 프레임 크기 = 쿨타임',
				body: '프레임의 가로 × 세로가 술식 쿨타임이 됩니다. 프레임 안의 빈 칸도 쿨타임에 포함되므로, 큰 술식은 강해질 수 있지만 더 자주 쏘기 어렵습니다.',
				bullets: ['2×2 = 4틱', '5×5 = 25틱', '11×11 = 121틱'],
				formula: '쿨타임 = 가로 × 세로\n명중 지연 = 고정 4틱',
				visual: 'frame'
			},
			{
				title: '3. 빨간 마나와 기본 회로',
				body: '빨간 마나는 기본 마나 소스입니다. 빨간 회로는 연결된 빨간 마나를 읽어 일반 데미지를 만듭니다. 예시는 3×2 프레임 하나로, 빨간 마나 2개가 2칸 타원 2개를 작동시켜 10데미지를 냅니다.',
				bullets: [
					'빨간 마나: 마나 비용 +1',
					'2칸 타원: floor(빨강 / 2) × 5',
					'예시에서는 두 타원이 같은 빨간 마나 2개를 읽습니다.',
					'5 + 5 = 일반 데미지 10'
				],
				formula: '3×2 프레임\n빨간 마나 2개 + 세로 타원 2개 = 10 데미지',
				visual: 'basic'
			},
			{
				title: '4. 전투 조작',
				body: '전투에서는 타겟을 지정하고 슬롯의 술식을 사용합니다. 모바일에서는 슬롯을 터치해서 발사하고, PC에서는 설정한 키를 사용합니다.',
				bullets: [
					'몬스터 클릭/터치: 타겟 지정',
					'수동 발사는 자동 마나 보존값의 영향을 받지 않습니다.',
					'자동 슬롯은 쿨타임 종료 시 마나 보존값을 지킬 수 있을 때 발사합니다.'
				],
				formula: '자동 마나 보존 10\n현재 마나 12, 비용 3 → 대기\n현재 마나 12, 비용 2 → 발사',
				visual: 'combat'
			},
			{
				title: '5. 맵, 별, 덱',
				body: '각 맵에는 3개의 별 점수 조건이 있습니다. 별은 다음 맵과 마나 회복 보너스를 여는 진행도입니다. 맵마다 필요한 술식 조합이 다르니 덱을 저장해두세요.',
				bullets: [
					'맵 1 별 1개 이상 → 맵 2 해금',
					'맵 2 별 1개 이상 → 맵 3 해금',
					'총 별 5개 이상 → 초당 마나 +4 보너스 사용 가능'
				],
				formula: '덱 = 저장된 술식 슬롯 5개\n별 = 진행도 + 마나 보너스',
				visual: 'deck'
			}
		]
	};
}

function escapeHtml(str: string): string {
	return String(str)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#039;');
}

interface BoardPiece {
	type: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

function tutorialBoardHtml(cols: number, rows: number, size: number, pieces: BoardPiece[]): string {
	const gap = Math.max(3, Math.round(size * 0.11));
	const w = cols * size + (cols - 1) * gap;
	const h = rows * size + (rows - 1) * gap;
	let html = '<div class="tutorialBoard" style="width:' + w + 'px;height:' + h + 'px">';
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			html +=
				'<div class="tutorialBoardCell" style="left:' +
				x * (size + gap) +
				'px;top:' +
				y * (size + gap) +
				'px;width:' +
				size +
				'px;height:' +
				size +
				'px;border-radius:' +
				Math.max(5, Math.round(size * 0.2)) +
				'px"></div>';
		}
	}
	for (const p of pieces) {
		const pw = p.w * size + (p.w - 1) * gap;
		const ph = p.h * size + (p.h - 1) * gap;
		html +=
			'<div class="tutorialBoardPiece ' +
			p.type +
			(p.h > p.w ? ' vertical' : '') +
			'" style="left:' +
			p.x * (size + gap) +
			'px;top:' +
			p.y * (size + gap) +
			'px;width:' +
			pw +
			'px;height:' +
			ph +
			'px"></div>';
	}
	return html + '</div>';
}

// 시각 자료 HTML 생성 — 앱이 만드는 정적 문자열만 포함한다 (사용자 입력 없음).
export function tutorialVisualHtml(type: string, en: boolean): string {
	if (type === 'flow') {
		return (
			'<div class="tutorialFlow"><div class="tutorialFlowItem"><div class="tutorialFlowIcon">1</div><div><b>' +
			escapeHtml(en ? 'Design' : '설계') +
			'</b><br><span class="small">' +
			escapeHtml(en ? 'Place mana and circuits.' : '마나와 회로를 배치합니다.') +
			'</span></div></div><div class="tutorialFlowItem"><div class="tutorialFlowIcon">2</div><div><b>' +
			escapeHtml(en ? 'Save' : '저장') +
			'</b><br><span class="small">' +
			escapeHtml(en ? 'Save the spell to slots 1-5.' : '술식을 1~5번 슬롯에 저장합니다.') +
			'</span></div></div><div class="tutorialFlowItem"><div class="tutorialFlowIcon">3</div><div><b>' +
			escapeHtml(en ? 'Fight' : '전투') +
			'</b><br><span class="small">' +
			escapeHtml(
				en ? 'Use your own spells against monsters.' : '내가 만든 술식으로 몬스터를 잡습니다.'
			) +
			'</span></div></div></div>'
		);
	}
	if (type === 'frame') {
		const small = tutorialBoardHtml(2, 2, 44, [
			{ type: 'red', x: 0, y: 0, w: 1, h: 1 },
			{ type: 'red', x: 1, y: 0, w: 1, h: 1 },
			{ type: 'circle', x: 1, y: 1, w: 1, h: 1 }
		]);
		const big = tutorialBoardHtml(5, 5, 22, [
			{ type: 'red', x: 1, y: 1, w: 1, h: 1 },
			{ type: 'circle', x: 3, y: 3, w: 1, h: 1 }
		]);
		return (
			'<div style="display:grid;gap:18px;text-align:center;justify-items:center">' +
			small +
			'<div class="tutorialFormula">2 × 2 = 4</div>' +
			big +
			'<div class="tutorialFormula">5 × 5 = 25</div></div>'
		);
	}
	if (type === 'basic') {
		const board = tutorialBoardHtml(3, 2, 52, [
			{ type: 'oval', x: 0, y: 0, w: 1, h: 2 },
			{ type: 'red', x: 1, y: 0, w: 1, h: 1 },
			{ type: 'red', x: 1, y: 1, w: 1, h: 1 },
			{ type: 'oval', x: 2, y: 0, w: 1, h: 2 }
		]);
		return (
			'<div style="display:grid;gap:16px;justify-items:center">' +
			board +
			'<div class="tutorialFormula">' +
			escapeHtml(en ? 'red 2 → oval 2 = 10' : '빨간 마나 2 → 타원 2 = 10') +
			'</div><div class="tutorialTip">' +
			escapeHtml(
				en
					? 'Both ovals read the two red mana in the middle.'
					: '양쪽 타원이 가운데 빨간 마나 2개를 모두 읽습니다.'
			) +
			'</div></div>'
		);
	}
	if (type === 'combat') {
		return '<div style="width:100%"><div class="tutorialCombatDemo"><div class="tutorialLane" style="left:20%"></div><div class="tutorialLane" style="left:40%"></div><div class="tutorialLane" style="left:60%"></div><div class="tutorialLane" style="left:80%"></div><div class="tutorialMonster" style="left:22%;top:26%">12</div><div class="tutorialMonster" style="left:60%;top:48%">5</div><div class="tutorialMonster" style="left:75%;top:18%">20</div><div class="tutorialBaseLine"></div></div><div class="tutorialSlotDemo"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div></div></div>';
	}
	if (type === 'deck') {
		return (
			'<div class="tutorialFlow"><div class="tutorialFlowItem"><div class="tutorialFlowIcon">★</div><div><b>' +
			escapeHtml(en ? 'Stars' : '별') +
			'</b><br><span class="small">' +
			escapeHtml(en ? 'Unlock maps and mana bonus.' : '맵과 마나 보너스를 해금합니다.') +
			'</span></div></div><div class="tutorialFlowItem"><div class="tutorialFlowIcon">D</div><div><b>' +
			escapeHtml(en ? 'Decks' : '덱') +
			'</b><br><span class="small">' +
			escapeHtml(en ? 'Save 10 sets of 5 spell slots.' : '5개 슬롯 묶음을 10개까지 저장합니다.') +
			'</span></div></div><div class="tutorialFlowItem"><div class="tutorialFlowIcon">M</div><div><b>' +
			escapeHtml(en ? 'Maps' : '맵') +
			'</b><br><span class="small">' +
			escapeHtml(en ? 'Use the right deck for each map.' : '맵에 맞는 덱을 불러오세요.') +
			'</span></div></div></div>'
		);
	}
	return '';
}
