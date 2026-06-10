// 게임 전역 상태 + 전투 엔진 — Jesulkr_v1.5.html의 game 객체(1029행)와
// 전투/기록/해금/덱/키바인딩 로직을 Svelte 5 runes 클래스로 이식했다.
// 화면 상태 전환은 setState() 하나로만 한다 (레거시 계약 #1).
import {
	BASE_MANA_REGEN,
	CANVAS_H,
	CANVAS_W,
	CONTROL_ACTIONS,
	CORE_AOE_TARGET_LIMIT,
	HIT_DELAY_TICKS,
	LANES,
	MANA_BONUS_STAR_COUNT,
	MAPS,
	MAX_MANA,
	STAR_MANA_REGEN,
	STAR_THRESHOLDS,
	TICK_SEC,
	TOOL_DESCRIPTIONS,
	UNLOCK_CHEAT_CODE
} from '../game/constants';
import {
	defaultRecords,
	defaultUnlocks,
	getMapRecord,
	getMapStars,
	getTotalStars,
	getUnlockText,
	isMapUnlocked,
	setMapRecord
} from '../game/records';
import { getSpellRequiredMap, requiredMapForTool } from '../game/spell-stats';
import type {
	BattleEffect,
	BindingTarget,
	Cast,
	ControlActionId,
	ControlBindings,
	KeyBinding,
	MapDef,
	Monster,
	Records,
	RunMode,
	ScreenState,
	Slots,
	Spell,
	SpellComponent,
	Tool,
	Unlocks
} from '../game/types';
import { i18n } from '../i18n.svelte';
import * as storage from '../storage';
import { ui } from './ui.svelte';

export class GameState {
	state = $state<ScreenState>('design');
	returnStateAfterDesign = $state<ScreenState>('ready');
	battleStarted = $state(false);

	// 전투 런타임
	score = $state(0);
	mana = $state(MAX_MANA);
	baseHp = $state(20);
	survival = $state(0);
	monsters = $state<Monster[]>([]);
	casts = $state<Cast[]>([]);
	effects = $state<BattleEffect[]>([]);
	cooldowns = $state<number[]>([0, 0, 0, 0, 0]);
	selectedTargetId = $state<number | null>(null);
	spawnTimer = 12;
	nextMonsterId = 1;
	nextCastId = 1;
	accumulator = 0;
	nextBossAt = Infinity;
	bossInterval = 30;
	battleSpeed = $state(1);

	// 맵/기록
	currentMap = $state<MapDef>(MAPS[1]!);
	activeRunMapId = $state<number | null>(null);
	activeRunMode = $state<RunMode | null>(null);
	selectedRunMode = $state<RunMode>('assist');
	unlocks = $state<Unlocks>(defaultUnlocks());
	records = $state<Records>(defaultRecords());

	// 영속 설정
	slots = $state<Slots>(storage.emptySlots());
	decks = $state<Slots[]>(storage.createEmptyDecks());
	deckNames = $state<string[]>(storage.createDefaultDeckNames());
	slotAutoModes = $state<boolean[]>([false, false, false, false, false]);
	autoManaReserve = $state(0);
	manaBonusEnabled = $state(true);
	keyBindings = $state<KeyBinding[]>(storage.defaultKeyBindings());
	controlBindings = $state<ControlBindings>(storage.defaultControlBindings());

	// 설계 보드 드래그 입력 임시 상태
	erasingDrag = false;
	placingDrag = false;
	lastDragPlaceKey: string | null = null;

	// 클라이언트에서만 호출 — localStorage 로드는 전부 여기서 일어난다 (SSR/프리렌더 안전).
	init(): void {
		this.selectedRunMode = storage.loadSelectedRunMode();
		this.unlocks = storage.loadUnlocks();
		this.records = storage.loadRecords();
		this.slots = storage.loadSlots();
		this.decks = storage.loadDecks();
		this.deckNames = storage.loadDeckNames();
		this.slotAutoModes = storage.loadSlotAutoModes();
		this.autoManaReserve = storage.loadAutoManaReserve();
		this.manaBonusEnabled = storage.loadManaBonusEnabled();
		this.keyBindings = storage.loadKeyBindings();
		this.controlBindings = storage.loadControlBindings();
		// 저장된 슬롯이나 덱이 있으면 바로 대기 화면을 보여준다 (레거시 1056행).
		this.setState(this.hasSavedSpell() || this.hasSavedDeck() ? 'ready' : 'design');
	}

	// ── 화면 상태 ───────────────────────────────────────────────

	setState(state: ScreenState): void {
		this.state = state;
	}

	openDesigner(): void {
		if (this.state !== 'design') this.returnStateAfterDesign = this.state;
		this.setState('design');
	}

	closeDesigner(): void {
		const fallback: ScreenState = this.battleStarted ? 'battle' : 'ready';
		const next =
			this.returnStateAfterDesign && this.returnStateAfterDesign !== 'design'
				? this.returnStateAfterDesign
				: fallback;
		this.setState(next);
	}

	stateLabel(): string {
		return this.state === 'ready'
			? '대기 중'
			: this.state === 'design'
				? '설계 중'
				: this.state === 'battle'
					? '전투 중'
					: this.state === 'paused'
						? '일시정지'
						: this.state === 'gameover'
							? '게임 오버'
							: this.state;
	}

	hasSavedSpell(): boolean {
		return this.slots.some(Boolean);
	}

	hasSavedDeck(): boolean {
		return this.decks.some((deck) => Array.isArray(deck) && deck.some(Boolean));
	}

	// ── 전투 흐름 ───────────────────────────────────────────────

	// activeRunMapId/Mode는 실제 진행 중인 전투의 맵·모드를 고정 저장해 기록 복제를 막는다 (레거시 BUGFIX).
	freshBattle(): void {
		this.score = 0;
		this.mana = MAX_MANA;
		this.baseHp = 20;
		this.survival = 0;
		this.monsters = [];
		this.casts = [];
		this.effects = [];
		this.cooldowns = [0, 0, 0, 0, 0];
		this.selectedTargetId = null;
		this.spawnTimer = 10;
		this.nextMonsterId = 1;
		this.nextCastId = 1;
		const map = this.currentMap || MAPS[1]!;
		this.activeRunMapId = map.id;
		this.activeRunMode = this.selectedRunMode || 'assist';
		this.bossInterval = map.bossInterval || 30;
		this.nextBossAt = map.repeatingBoss ? map.firstBossAt || 30 : Infinity;
	}

	startBattle(): void {
		if (!this.hasSavedSpell()) {
			ui.toast('술식을 하나 이상 저장해야 전투를 시작할 수 있습니다.', 'bad');
			this.setState('design');
			return;
		}
		if (this.battleStarted && this.state !== 'gameover') this.recordCurrentRun();
		if (!this.currentMap || !this.isMapUnlockedById(this.currentMap.id))
			this.currentMap = this.getFirstUnlockedMap();
		this.freshBattle();
		this.battleStarted = true;
		this.setState('battle');
		ui.toast(this.currentMap.shortName + ' 시작', 'good');
	}

	restartCurrentBattle(): void {
		if (!this.hasSavedSpell()) {
			this.setState('design');
			ui.toast('저장된 술식이 필요합니다.', 'bad');
			return;
		}
		if (!this.currentMap || !this.isMapUnlockedById(this.currentMap.id))
			this.currentMap = this.getFirstUnlockedMap();
		this.startBattle();
	}

	togglePause(): void {
		if (this.state === 'battle') {
			this.setState('paused');
			ui.toast('일시정지');
		} else if (this.state === 'paused') {
			this.setState('battle');
			ui.toast('전투 재개', 'good');
		}
	}

	setBattleSpeed(speed: number): void {
		this.battleSpeed = [1, 2, 4, 8].includes(speed) ? speed : 1;
		ui.toast('전투 속도 ' + this.battleSpeed + '배');
	}

	openMapSelect(): void {
		if (this.state === 'battle') this.setState('paused');
		ui.mapModalOpen = true;
		ui.mainMenuOpen = false;
		if (!this.hasSavedSpell())
			ui.toast('맵은 볼 수 있지만 전투 시작에는 저장된 술식이 필요합니다.', 'bad');
	}

	closeMapSelect(): void {
		ui.mapModalOpen = false;
	}

	setSelectedRunMode(mode: string): void {
		this.selectedRunMode = mode === 'pure' ? 'pure' : 'assist';
		storage.saveSelectedRunMode(this.selectedRunMode);
		ui.toast('기록 모드: ' + this.getRunModeLabel(this.selectedRunMode), 'good');
	}

	getRunModeLabel(mode: RunMode | null): string {
		return mode === 'pure' ? '수동 모드' : '자동 모드';
	}

	runControlAction(action: ControlActionId): void {
		if (action === 'toggleDesign') {
			if (this.state === 'design') this.closeDesigner();
			else this.openDesigner();
			return;
		}
		if (action === 'pause') {
			this.togglePause();
			return;
		}
		if (action === 'restart') {
			if (this.state === 'design') {
				ui.toast('전투 화면에서 재시작할 수 있습니다.', 'bad');
				return;
			}
			this.restartCurrentBattle();
			return;
		}
		if (action === 'mapSelect') {
			this.openMapSelect();
			return;
		}
		if (action === 'speed1') return this.setBattleSpeed(1);
		if (action === 'speed2') return this.setBattleSpeed(2);
		if (action === 'speed4') return this.setBattleSpeed(4);
		if (action === 'speed8') return this.setBattleSpeed(8);
	}

	// ── 고정 틱 엔진 ────────────────────────────────────────────

	// rAF 루프(BattleCanvas)가 매 프레임 호출한다. 배속은 적산 속도만 높인다 (레거시 1311행).
	advance(dtSeconds: number): void {
		if (this.state === 'battle') this.accumulator += dtSeconds * this.battleSpeed;
		else this.accumulator = 0;
		while (this.accumulator >= TICK_SEC) {
			if (this.state === 'battle') this.updateBattleTick();
			this.accumulator -= TICK_SEC;
		}
	}

	getEffectiveManaRegen(): number {
		return this.canUseManaBonus() && this.manaBonusEnabled ? STAR_MANA_REGEN : BASE_MANA_REGEN;
	}

	canUseManaBonus(): boolean {
		return this.totalStarsWithLiveRun() >= MANA_BONUS_STAR_COUNT;
	}

	totalStarsWithLiveRun(): number {
		const liveRun =
			this.battleStarted && this.activeRunMapId
				? { mapId: Number(this.activeRunMapId), score: this.score || 0 }
				: null;
		return getTotalStars(this.records, liveRun);
	}

	toggleManaBonus(): void {
		if (!this.canUseManaBonus()) {
			ui.toast('별 5개 이상부터 마나 보너스를 사용할 수 있습니다.', 'bad');
			return;
		}
		this.manaBonusEnabled = !this.manaBonusEnabled;
		storage.saveManaBonusEnabled(this.manaBonusEnabled);
		ui.toast(
			'마나 보너스 ' + (this.manaBonusEnabled ? 'ON' : 'OFF'),
			this.manaBonusEnabled ? 'good' : ''
		);
	}

	private updateBattleTick(): void {
		this.survival += TICK_SEC;
		this.mana = Math.min(MAX_MANA, this.mana + this.getEffectiveManaRegen() * TICK_SEC);
		for (let i = 0; i < this.cooldowns.length; i++) if (this.cooldowns[i] > 0) this.cooldowns[i]--;
		this.updateAutoSlots();
		this.spawnTimer--;
		const map = this.currentMap || MAPS[1]!;
		if (map.repeatingBoss && this.survival >= this.nextBossAt) {
			this.spawnMonster(map.bossHp || 500, true);
			// 보스 주기 하한 없음 — 같은 틱 무한 스폰만 막고 다음 틱에 재검사한다.
			this.bossInterval = this.bossInterval * (map.bossIntervalDecay || 0.84);
			this.nextBossAt += this.bossInterval;
		}
		if (this.spawnTimer <= 0) {
			this.spawnMonster();
			// 스폰 간격 하한 없음 — 실행 안전상 1틱만 보장한다.
			const interval = 1.35 - this.survival * 0.008;
			const nextTicks = Math.floor((interval / TICK_SEC) * (0.75 + Math.random() * 0.5));
			this.spawnTimer = Math.max(1, nextTicks);
		}
		const baseY = CANVAS_H - 34;
		for (const m of this.monsters) {
			m.y += m.speed * TICK_SEC;
			if (m.y > baseY) {
				m.reached = true;
				// HP 500 보스는 기지에 닿는 순간 즉시 게임 오버, 일반 몬스터는 기지 HP 1 감소.
				if (m.boss || m.maxHp >= 500) {
					this.baseHp = 0;
				} else {
					this.baseHp -= 1;
				}
				this.effects.push({
					type: 'base',
					x: m.x,
					y: baseY,
					t: 0,
					life: 0.5,
					text: m.boss || m.maxHp >= 500 ? '보스 돌파' : '기지 피해'
				});
				if (this.selectedTargetId === m.id) this.selectedTargetId = null;
			}
		}
		this.monsters = this.monsters.filter((m) => !m.reached && m.hp > 0);
		for (const c of this.casts) {
			c.remainingTicks--;
			if (c.remainingTicks <= 0) {
				c.done = true;
				this.resolveCast(c);
			}
		}
		this.casts = this.casts.filter((c) => !c.done);
		for (const e of this.effects) e.t += TICK_SEC;
		this.effects = this.effects.filter((e) => e.t < e.life);
		if (this.baseHp <= 0) {
			this.baseHp = 0;
			this.recordCurrentRun();
			this.setState('gameover');
			ui.toast('게임 오버', 'bad');
		}
	}

	spawnMonster(forcedHp?: number, boss?: boolean): void {
		const lane = Math.floor(Math.random() * LANES);
		const laneW = CANVAS_W / LANES;
		const map = this.currentMap || MAPS[1]!;
		const hp = forcedHp || map.minHp + Math.floor(Math.random() * (map.maxHp - map.minHp + 1));
		const speed = boss ? 25 : 42 + this.survival * 0.45 + Math.random() * 18;
		this.monsters.push({
			id: this.nextMonsterId++,
			lane,
			x: laneW * lane + laneW / 2,
			y: boss ? -42 : -26,
			hp,
			maxHp: hp,
			speed,
			boss: !!boss
		});
		if (boss) ui.toast('HP 500 보스 등장', 'bad');
	}

	// 캔버스 클릭으로 타겟 지정 (논리 좌표 기준, 레거시 1557행).
	canvasClick(x: number, y: number): void {
		let picked: Monster | null = null;
		let best = Infinity;
		for (const m of this.monsters) {
			const d = Math.hypot(m.x - x, m.y - y);
			const r = m.boss ? 44 : 30;
			if (d < r && d < best) {
				picked = m;
				best = d;
			}
		}
		if (picked) {
			this.selectedTargetId = picked.id;
			ui.toast('타겟 지정: HP ' + picked.hp);
		}
	}

	getAutoTarget(): Monster | null {
		let best: Monster | null = null;
		for (const m of this.monsters) {
			if (m.hp <= 0) continue;
			if (!best || m.y > best.y) best = m;
		}
		return best;
	}

	getCurrentTarget(): Monster | null {
		return (
			this.monsters.find((m) => m.id === this.selectedTargetId && m.hp > 0) || this.getAutoTarget()
		);
	}

	castSlot(index: number): boolean {
		return this.tryCastSlot(index, { manual: true, silent: false });
	}

	tryCastSlot(
		index: number,
		opts: { manual?: boolean; silent?: boolean; auto?: boolean } = {}
	): boolean {
		const silent = !!opts.silent;
		const spell = this.slots[index];
		if (!spell) {
			if (!silent) ui.toast('이 슬롯에는 술식이 없습니다.', 'bad');
			return false;
		}
		const reqMap = getSpellRequiredMap(spell);
		if (!this.isMapUnlockedById(reqMap)) {
			if (!silent) ui.toast('이 술식은 맵 ' + reqMap + ' 해금 후 사용할 수 있습니다.', 'bad');
			return false;
		}
		if (this.state !== 'battle') {
			if (!silent) ui.toast('전투 중에만 술식을 사용할 수 있습니다.', 'bad');
			return false;
		}
		if (this.cooldowns[index] > 0) {
			if (!silent) ui.toast('아직 쿨타임입니다.', 'bad');
			return false;
		}
		if (this.mana < spell.manaCost) {
			if (!silent) ui.toast('마나 부족', 'bad');
			return false;
		}
		// 자동 발사만 마나 보존값을 지킨다. 수동 입력은 항상 발사한다 (레거시 1578행).
		if (opts.auto && this.mana - spell.manaCost < this.autoManaReserve) return false;
		const target = this.getCurrentTarget();
		if (!target) {
			if (!silent) ui.toast('대상 없음', 'bad');
			return false;
		}
		this.mana -= spell.manaCost;
		this.cooldowns[index] = spell.castTime;
		this.casts.push({
			id: this.nextCastId++,
			spell: storage.deepClone(spell),
			targetId: target.id,
			slotIndex: index,
			remainingTicks: HIT_DELAY_TICKS,
			totalTicks: HIT_DELAY_TICKS
		});
		return true;
	}

	private updateAutoSlots(): void {
		if (this.state !== 'battle') return;
		if ((this.activeRunMode || this.selectedRunMode) === 'pure') return;
		for (let i = 0; i < 5; i++) {
			if (!this.slotAutoModes[i]) continue;
			if (this.cooldowns[i] > 0) continue;
			this.tryCastSlot(i, { manual: false, silent: true, auto: true });
		}
	}

	private resolveCast(cast: Cast): void {
		let target = this.monsters.find((m) => m.id === cast.targetId && m.hp > 0);
		if (!target) target = this.getAutoTarget() ?? undefined;
		if (!target) return;
		const dmg = cast.spell.damage;
		target.hp -= dmg;
		this.effects.push({ type: 'hit', x: target.x, y: target.y, t: 0, life: 0.5, text: '-' + dmg });

		// [9칸 혼합 핵 특수 데미지: 분산] 기지에 가까운 순서로 최대 3개에게 각각 피해.
		const aoe = Number(cast.spell.aoeDamage) || 0;
		if (aoe > 0) {
			const aoeTargets = this.monsters
				.filter((m) => m.hp > 0)
				.sort((a, b) => b.y - a.y)
				.slice(0, CORE_AOE_TARGET_LIMIT);
			for (const m of aoeTargets) {
				m.hp -= aoe;
				this.effects.push({ type: 'hit', x: m.x, y: m.y, t: 0, life: 0.42, text: '-' + aoe });
			}
			this.effects.push({
				type: 'aoe',
				x: CANVAS_W / 2,
				y: CANVAS_H / 2,
				t: 0,
				life: 0.55,
				text: '분산 ' + aoe
			});
		}

		let killedAny = false;
		for (const m of this.monsters) {
			if (m.hp <= 0) {
				killedAny = true;
				this.score += m.maxHp * 10;
				this.effects.push({
					type: 'kill',
					x: m.x,
					y: m.y,
					t: 0,
					life: 0.7,
					text: '+' + m.maxHp * 10
				});
				if (this.selectedTargetId === m.id) this.selectedTargetId = null;
			}
		}
		if (killedAny) this.checkMapUnlocks();
		this.monsters = this.monsters.filter((m) => m.hp > 0);
	}

	// ── 기록 / 별 / 해금 ────────────────────────────────────────

	// 최고 기록은 실제 이번 전투가 시작된 맵(activeRunMapId)과 모드(activeRunMode)에만 저장한다.
	recordCurrentRun(): boolean {
		if (!this.battleStarted) return false;
		const id = String(this.activeRunMapId || '');
		if (!id || !MAPS[Number(id)]) return false;
		const mode: RunMode = this.activeRunMode === 'pure' ? 'pure' : 'assist';
		const rec = getMapRecord(this.records, id, mode);
		const next = {
			score: Math.max(rec.score || 0, this.score || 0),
			time: Math.max(rec.time || 0, this.survival || 0)
		};
		const changed = next.score !== rec.score || next.time !== rec.time;
		setMapRecord(this.records, id, mode, next);
		if (changed) storage.saveRecords(this.records);
		return changed;
	}

	checkMapUnlocks(): void {
		// activeRunMapId가 없으면 현재 점수가 어떤 맵의 전투인지 보장할 수 없으므로 기록하지 않는다.
		if (!this.activeRunMapId) return;
		const before2 = this.isMapUnlockedById(2),
			before3 = this.isMapUnlockedById(3),
			beforeStars = getTotalStars(this.records),
			beforeRegen = this.getEffectiveManaRegen();
		this.recordCurrentRun();
		const after2 = this.isMapUnlockedById(2),
			after3 = this.isMapUnlockedById(3),
			afterStars = getTotalStars(this.records),
			afterRegen = this.getEffectiveManaRegen();
		if (!before2 && after2) ui.toast('맵 2 해금!', 'good');
		else if (!before3 && after3) ui.toast('맵 3 해금!', 'good');
		else if (beforeStars < afterStars) ui.toast('별 획득! ★ ' + afterStars + '/9', 'good');
		if (beforeRegen < afterRegen) ui.toast('별 5개 달성: 초당 마나 ' + STAR_MANA_REGEN, 'good');
	}

	isMapUnlockedById(id: number | string): boolean {
		return isMapUnlocked(this.records, this.unlocks, id);
	}

	getFirstUnlockedMap(): MapDef {
		for (let i = 3; i >= 1; i--) if (this.isMapUnlockedById(i)) return MAPS[i]!;
		return MAPS[1]!;
	}

	getUnlockTextById(id: number): string {
		return getUnlockText(id);
	}

	getMapStarsById(id: number): number {
		return getMapStars(this.records, id);
	}

	// 테스트용 치트: 모든 맵을 열고 assist 기록을 3별 기준 점수로 채운다 (레거시 1429행).
	tryUnlockAllMaps(code: string): boolean {
		if ((code || '').trim() !== UNLOCK_CHEAT_CODE) {
			ui.toast('비밀번호가 틀렸습니다.', 'bad');
			return false;
		}
		this.unlocks = { '1': true, '2': true, '3': true };
		for (const id of [1, 2, 3]) {
			const thresholds = STAR_THRESHOLDS[id] || [];
			const threeStarScore = thresholds[2] || 0;
			const rec = getMapRecord(this.records, id, 'assist');
			setMapRecord(this.records, id, 'assist', {
				score: Math.max(rec.score || 0, threeStarScore),
				time: Math.max(rec.time || 0, 1)
			});
		}
		storage.saveUnlocks(this.unlocks);
		storage.saveRecords(this.records);
		ui.toast('테스트 모드: 모든 맵과 별 9개 해금', 'good');
		return true;
	}

	// ── 부품 해금 ───────────────────────────────────────────────

	isToolUnlocked(tool: Tool): boolean {
		return this.isMapUnlockedById(requiredMapForTool(tool));
	}

	getLockedToolNames(components: SpellComponent[]): string[] {
		const names: string[] = [];
		const seen = new Set<string>();
		for (const c of components || []) {
			const req = requiredMapForTool(c.type);
			if (req > 1 && !this.isMapUnlockedById(req) && !seen.has(c.type)) {
				seen.add(c.type);
				names.push(TOOL_DESCRIPTIONS[c.type]?.name || c.type);
			}
		}
		return names;
	}

	// ── 슬롯 / 덱 ───────────────────────────────────────────────

	setSlot(index: number, spell: Spell): void {
		this.slots[index] = spell;
		storage.saveSlots(this.slots);
	}

	toggleSlotAuto(index: number): void {
		const slotMode =
			this.state === 'battle' || this.state === 'paused'
				? this.activeRunMode || this.selectedRunMode
				: this.selectedRunMode;
		if (slotMode === 'pure') {
			ui.toast('수동 모드에서는 자동 발사를 사용할 수 없습니다.', 'bad');
			return;
		}
		if (!this.slots[index]) {
			ui.toast('이 슬롯에는 술식이 없습니다.', 'bad');
			return;
		}
		this.slotAutoModes[index] = !this.slotAutoModes[index];
		storage.saveSlotAutoModes(this.slotAutoModes);
		ui.toast(
			index + 1 + '번 슬롯: ' + (this.slotAutoModes[index] ? '자동' : '수동'),
			this.slotAutoModes[index] ? 'good' : ''
		);
	}

	setAutoManaReserve(value: number): void {
		const n = Math.floor(Number(value));
		this.autoManaReserve = Number.isFinite(n) ? Math.max(0, Math.min(MAX_MANA, n)) : 0;
		storage.saveAutoManaReserve(this.autoManaReserve);
	}

	getDeckName(index: number): string {
		return (this.deckNames && this.deckNames[index]) || '덱 ' + (index + 1);
	}

	getDeckDisplayName(index: number): string {
		const raw = this.getDeckName(index);
		if (i18n.language === 'en' && /^덱\s*\d+$/.test(raw)) return 'Deck ' + (index + 1);
		return i18n.t(raw);
	}

	saveDeckName(index: number, name: string): void {
		this.deckNames[index] = ((name || '').trim() || '덱 ' + (index + 1)).slice(0, 18);
		storage.saveDeckNames(this.deckNames);
		ui.toast('덱 이름을 저장했습니다.', 'good');
	}

	saveCurrentSlotsToDeck(index: number, name: string): void {
		const trimmed = (name || '').trim();
		if (trimmed) {
			this.deckNames[index] = trimmed.slice(0, 18);
			storage.saveDeckNames(this.deckNames);
		}
		this.decks[index] = storage.deepClone(this.slots);
		storage.saveDecks(this.decks);
		ui.toast('현재 5개 슬롯을 ' + this.getDeckDisplayName(index) + '에 저장했습니다.', 'good');
	}

	loadDeckToSlots(index: number): boolean {
		const deck = (this.decks[index] || storage.emptyDeck()).map((spell) =>
			spell ? (storage.deepClone(spell) as Spell) : null
		);
		if (!deck.some(Boolean)) {
			ui.toast('이 덱은 비어 있습니다.', 'bad');
			return false;
		}
		this.slots = deck;
		storage.saveSlots(this.slots);
		ui.toast(this.getDeckDisplayName(index) + '을 현재 슬롯에 불러왔습니다.', 'good');
		return true;
	}

	// ── 키 바인딩 ───────────────────────────────────────────────

	sameBinding(binding: KeyBinding | null | undefined, e: KeyboardEvent): boolean {
		if (!binding || !e) return false;
		if (binding.code && e.code && binding.code === e.code) return true;
		if (binding.key && e.key && String(binding.key).toLowerCase() === String(e.key).toLowerCase())
			return true;
		return false;
	}

	getSlotIndexForEvent(e: KeyboardEvent): number {
		for (let i = 0; i < 5; i++) if (this.sameBinding(this.keyBindings[i], e)) return i;
		return -1;
	}

	getControlActionForEvent(e: KeyboardEvent): ControlActionId | null {
		for (const action of CONTROL_ACTIONS) {
			if (this.sameBinding(this.controlBindings[action.id], e)) return action.id;
		}
		return null;
	}

	getSlotKeyLabel(index: number): string {
		const b = (this.keyBindings && this.keyBindings[index]) || storage.defaultKeyBindings()[index];
		return b.label || storage.formatKeyLabel(b.code, b.key) || String(index + 1);
	}

	getControlKeyLabel(actionId: ControlActionId): string {
		const b =
			(this.controlBindings && this.controlBindings[actionId]) ||
			storage.defaultControlBindings()[actionId];
		return b.label || storage.formatKeyLabel(b.code, b.key) || '?';
	}

	bindingNameForTarget(target: BindingTarget | null): string {
		if (!target) return '';
		if (target.type === 'slot') return '슬롯 ' + (target.index + 1);
		const action = CONTROL_ACTIONS.find((a) => a.id === target.id);
		return action ? action.name : target.id;
	}

	setBindingForTarget(target: BindingTarget, binding: KeyBinding): void {
		if (target.type === 'slot') {
			this.keyBindings[target.index] = binding;
			storage.saveKeyBindings(this.keyBindings);
		} else {
			this.controlBindings[target.id] = binding;
			storage.saveControlBindings(this.controlBindings);
		}
	}

	findBindingConflict(target: BindingTarget, binding: KeyBinding): string | null {
		for (let i = 0; i < 5; i++) {
			if (
				!(target.type === 'slot' && target.index === i) &&
				this.sameBindingValue(this.keyBindings[i], binding)
			)
				return '슬롯 ' + (i + 1);
		}
		for (const action of CONTROL_ACTIONS) {
			if (
				!(target.type === 'control' && target.id === action.id) &&
				this.sameBindingValue(this.controlBindings[action.id], binding)
			)
				return action.name;
		}
		return null;
	}

	private sameBindingValue(a: KeyBinding | null | undefined, b: KeyBinding): boolean {
		if (!a || !b) return false;
		if (a.code && b.code && a.code === b.code) return true;
		if (a.key && b.key && String(a.key).toLowerCase() === String(b.key).toLowerCase()) return true;
		return false;
	}

	eventToBinding(e: KeyboardEvent): KeyBinding | null {
		const blocked = [
			'Escape',
			'CapsLock',
			'ShiftLeft',
			'ShiftRight',
			'ControlLeft',
			'ControlRight',
			'AltLeft',
			'AltRight',
			'MetaLeft',
			'MetaRight'
		];
		if (blocked.includes(e.code)) return null;
		return { code: e.code || '', key: e.key || '', label: storage.formatKeyLabel(e.code, e.key) };
	}

	resetKeyBindings(): void {
		this.keyBindings = storage.defaultKeyBindings();
		this.controlBindings = storage.defaultControlBindings();
		ui.keyCaptureTarget = null;
		storage.saveKeyBindings(this.keyBindings);
		storage.saveControlBindings(this.controlBindings);
		ui.toast('모든 키를 기본값으로 초기화했습니다.', 'good');
	}

	// ── 전체 초기화 ─────────────────────────────────────────────

	clearAll(): void {
		// 진행 중이던 전투 런을 먼저 무효화해 다음 맵으로 기록이 새는 것을 막는다 (레거시 2677행).
		this.battleStarted = false;
		this.activeRunMapId = null;
		this.activeRunMode = null;
		this.score = 0;
		this.mana = MAX_MANA;
		this.baseHp = 20;
		this.survival = 0;
		this.monsters = [];
		this.casts = [];
		this.effects = [];
		this.cooldowns = [0, 0, 0, 0, 0];
		this.selectedTargetId = null;
		this.spawnTimer = 10;
		this.nextBossAt = Infinity;
		this.bossInterval = 30;

		storage.clearAllStorage();

		this.slots = storage.emptySlots();
		this.decks = storage.createEmptyDecks();
		this.deckNames = storage.createDefaultDeckNames();
		this.keyBindings = storage.defaultKeyBindings();
		this.controlBindings = storage.defaultControlBindings();
		ui.keyCaptureTarget = null;
		this.unlocks = defaultUnlocks();
		this.records = defaultRecords();
		this.currentMap = MAPS[1]!;
		this.selectedRunMode = 'assist';
		this.slotAutoModes = [false, false, false, false, false];
		this.autoManaReserve = 0;
		this.manaBonusEnabled = true;
		this.returnStateAfterDesign = 'ready';
		this.setState('design');
		ui.toast('저장 데이터를 초기화했습니다.', 'good');
		// 언어 설정도 삭제되므로 새로고침 후 언어 선택창으로 돌아간다.
		setTimeout(() => location.reload(), 350);
	}
}

export const gameState = new GameState();
