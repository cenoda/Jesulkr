// Domain types ported from Jesulkr_v1.5.html.

export type ComponentType =
	| 'red'
	| 'blueGen'
	| 'wire'
	| 'circle'
	| 'oval'
	| 'kernel'
	| 'mixed2'
	| 'mixedCore';

export type Tool = ComponentType | 'eraser';

export interface SpellComponent {
	id: number;
	type: ComponentType;
	x: number;
	y: number;
	w: number;
	h: number;
	rotation: 0 | 1;
}

export interface SpellModel {
	width: number;
	height: number;
	components: SpellComponent[];
}

export interface SpellStats {
	castTime: number;
	seconds: number;
	manaCost: number;
	redCount: number;
	activeBlueCount: number;
	inactiveBlueCount: number;
	damage: number;
	aoeDamage: number;
	breakdown: string[];
	valid: boolean;
}

export interface Spell extends SpellModel {
	id: string;
	name: string;
	castTime: number;
	manaCost: number;
	damage: number;
	aoeDamage: number;
	breakdown: string[];
}

export type Slots = (Spell | null)[];

export interface MapDef {
	id: number;
	shortName: string;
	name: string;
	desc: string;
	minHp: number;
	maxHp: number;
	repeatingBoss?: boolean;
	firstBossAt?: number;
	bossHp?: number;
	bossInterval?: number;
	bossIntervalDecay?: number;
}

export interface Monster {
	id: number;
	lane: number;
	x: number;
	y: number;
	hp: number;
	maxHp: number;
	speed: number;
	boss: boolean;
	reached?: boolean;
}

export interface Cast {
	id: number;
	spell: Spell;
	targetId: number;
	slotIndex: number;
	remainingTicks: number;
	totalTicks: number;
	done?: boolean;
}

export type BattleEffectType = 'hit' | 'kill' | 'aoe' | 'base';

export interface BattleEffect {
	type: BattleEffectType;
	x: number;
	y: number;
	t: number;
	life: number;
	text: string;
}

export type RunMode = 'assist' | 'pure';

export interface MapRecord {
	score: number;
	time: number;
}

export type ModeRecords = Record<string, MapRecord>;

export interface Records {
	assist: ModeRecords;
	pure: ModeRecords;
}

export type Unlocks = Record<string, boolean>;

// 화면 상태 머신 — 전환은 GameState.setState() 하나로만 한다 (레거시 계약).
export type ScreenState = 'design' | 'ready' | 'battle' | 'paused' | 'gameover';

export interface KeyBinding {
	code: string;
	key: string;
	label: string;
}

export type ControlActionId =
	| 'toggleDesign'
	| 'pause'
	| 'restart'
	| 'mapSelect'
	| 'speed1'
	| 'speed2'
	| 'speed4'
	| 'speed8';

export interface ControlAction {
	id: ControlActionId;
	name: string;
	desc: string;
	def: KeyBinding;
}

export type ControlBindings = Record<ControlActionId, KeyBinding>;

export type BindingTarget =
	| { type: 'slot'; index: number }
	| { type: 'control'; id: ControlActionId };

export type Language = 'ko' | 'en';

export interface ToolDescription {
	name: string;
	text: string;
	formula: string;
}
