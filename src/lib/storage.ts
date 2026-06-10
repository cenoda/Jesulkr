// localStorage IO 계층 — 키는 레거시와 동일하게 유지한다 (docs/data-storage.md).
// GitHub Pages 프리렌더(SSR) 단계에는 localStorage가 없으므로 browser 가드가 필수다.
import { browser } from '$app/environment';
import { CONTROL_ACTIONS, MAX_MANA, STORAGE_KEYS } from './game/constants';
import { defaultRecords, defaultUnlocks, normalizeRecordShape } from './game/records';
import { normalizeSpell } from './game/spell-normalize';
import type {
	ControlBindings,
	KeyBinding,
	Language,
	Records,
	RunMode,
	Slots,
	Spell,
	Unlocks
} from './game/types';

function read(key: string): string | null {
	if (!browser) return null;
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function write(key: string, value: string): void {
	if (!browser) return;
	try {
		localStorage.setItem(key, value);
	} catch {
		// 저장 공간 부족 등은 조용히 무시한다 (레거시 동작과 동일하게 게임은 계속 진행).
	}
}

function remove(key: string): void {
	if (!browser) return;
	try {
		localStorage.removeItem(key);
	} catch {
		// ignore
	}
}

export function emptySlots(): Slots {
	return [null, null, null, null, null];
}

export function loadSlots(): Slots {
	const slots = emptySlots();
	const raw = read(STORAGE_KEYS.slots) ?? read(STORAGE_KEYS.slotsLegacy);
	if (!raw) return slots;
	try {
		const arr = JSON.parse(raw);
		if (!Array.isArray(arr)) return slots;
		for (let i = 0; i < 5; i++) slots[i] = normalizeSpell(arr[i]);
	} catch {
		return emptySlots();
	}
	return slots;
}

export function saveSlots(slots: Slots): void {
	write(STORAGE_KEYS.slots, JSON.stringify(slots));
}

export function emptyDeck(): Slots {
	return [null, null, null, null, null];
}

export function createEmptyDecks(): Slots[] {
	return Array.from({ length: 10 }, emptyDeck);
}

export function createDefaultDeckNames(): string[] {
	return Array.from({ length: 10 }, (_, i) => '덱 ' + (i + 1));
}

export function loadDecks(): Slots[] {
	const decks = createEmptyDecks();
	const raw = read(STORAGE_KEYS.decks);
	if (!raw) return decks;
	try {
		const saved = JSON.parse(raw);
		if (!Array.isArray(saved)) return decks;
		for (let d = 0; d < 10; d++) {
			const rawDeck = Array.isArray(saved[d])
				? saved[d]
				: saved[d] && Array.isArray(saved[d].slots)
					? saved[d].slots
					: null;
			if (!rawDeck) continue;
			decks[d] = emptyDeck();
			for (let i = 0; i < 5; i++) decks[d][i] = normalizeSpell(rawDeck[i]);
		}
	} catch {
		// 손상된 덱 데이터는 기본값으로 대체
	}
	return decks;
}

export function saveDecks(decks: Slots[]): void {
	write(STORAGE_KEYS.decks, JSON.stringify(decks));
}

export function loadDeckNames(): string[] {
	const names = createDefaultDeckNames();
	const raw = read(STORAGE_KEYS.deckNames);
	if (!raw) return names;
	try {
		const saved = JSON.parse(raw);
		if (!Array.isArray(saved)) return names;
		for (let i = 0; i < 10; i++) {
			const name = String(saved[i] || '').trim();
			if (name) names[i] = name.slice(0, 18);
		}
	} catch {
		// ignore
	}
	return names;
}

export function saveDeckNames(names: string[]): void {
	write(STORAGE_KEYS.deckNames, JSON.stringify(names));
}

export function loadRecords(): Records {
	const raw =
		read(STORAGE_KEYS.records) ??
		read(STORAGE_KEYS.recordsLegacyV2) ??
		read(STORAGE_KEYS.recordsLegacyV1);
	if (!raw) return defaultRecords();
	try {
		return normalizeRecordShape(JSON.parse(raw));
	} catch {
		return defaultRecords();
	}
}

export function saveRecords(records: Records): void {
	write(STORAGE_KEYS.records, JSON.stringify(records));
}

export function loadUnlocks(): Unlocks {
	remove(STORAGE_KEYS.recordsLegacyV1); // 레거시 v1 기록 키는 발견 즉시 정리 (2270행)
	const unlocks = defaultUnlocks();
	const raw = read(STORAGE_KEYS.unlocks);
	if (!raw) return unlocks;
	try {
		const saved = JSON.parse(raw);
		for (const id of ['1', '2', '3']) {
			if (saved && typeof saved[id] === 'boolean') unlocks[id] = saved[id];
		}
	} catch {
		// ignore
	}
	unlocks['1'] = true;
	return unlocks;
}

export function saveUnlocks(unlocks: Unlocks): void {
	write(STORAGE_KEYS.unlocks, JSON.stringify(unlocks));
}

export function defaultKeyBindings(): KeyBinding[] {
	return [1, 2, 3, 4, 5].map((n) => ({ code: 'Digit' + n, key: String(n), label: String(n) }));
}

export function defaultControlBindings(): ControlBindings {
	const result = {} as ControlBindings;
	for (const action of CONTROL_ACTIONS) result[action.id] = { ...action.def };
	return result;
}

export function formatKeyLabel(code: string, key: string): string {
	if (code && code.startsWith('Key')) return code.slice(3).toUpperCase();
	if (code && code.startsWith('Digit')) return code.slice(5);
	if (code && code.startsWith('Numpad')) return 'N' + code.slice(6);
	if (code === 'Space') return 'SPC';
	if (code === 'Tab') return 'TAB';
	if (code === 'ArrowUp') return '↑';
	if (code === 'ArrowDown') return '↓';
	if (code === 'ArrowLeft') return '←';
	if (code === 'ArrowRight') return '→';
	if (key && key.length === 1) return key.toUpperCase();
	return (key || code || '?').replace('Control', 'Ctrl').slice(0, 7);
}

export function normalizeKeyBinding(raw: unknown): KeyBinding | null {
	if (!raw || typeof raw !== 'object') return null;
	const r = raw as Partial<KeyBinding>;
	const code = String(r.code || '').trim();
	const key = String(r.key || '');
	const label = String(r.label || formatKeyLabel(code, key) || '').trim();
	if (!code && !key) return null;
	return { code, key, label: label.slice(0, 7) };
}

export function loadKeyBindings(): KeyBinding[] {
	const defaults = defaultKeyBindings();
	const raw = read(STORAGE_KEYS.keyBindings);
	if (!raw) return defaults;
	try {
		const saved = JSON.parse(raw);
		if (!Array.isArray(saved)) return defaults;
		return defaults.map((def, i) => normalizeKeyBinding(saved[i]) || def);
	} catch {
		return defaults;
	}
}

export function saveKeyBindings(bindings: KeyBinding[]): void {
	write(STORAGE_KEYS.keyBindings, JSON.stringify(bindings));
}

export function loadControlBindings(): ControlBindings {
	const defaults = defaultControlBindings();
	const raw = read(STORAGE_KEYS.controlBindings);
	if (!raw) return defaults;
	try {
		const saved = JSON.parse(raw);
		const result = defaultControlBindings();
		if (!saved || typeof saved !== 'object') return defaults;
		for (const action of CONTROL_ACTIONS) {
			result[action.id] = normalizeKeyBinding(saved[action.id]) || result[action.id];
		}
		return result;
	} catch {
		return defaults;
	}
}

export function saveControlBindings(bindings: ControlBindings): void {
	write(STORAGE_KEYS.controlBindings, JSON.stringify(bindings));
}

export function loadSlotAutoModes(): boolean[] {
	const raw = read(STORAGE_KEYS.slotAutoModes);
	if (!raw) return [false, false, false, false, false];
	try {
		const arr = JSON.parse(raw);
		return Array.from({ length: 5 }, (_, i) => !!(Array.isArray(arr) && arr[i]));
	} catch {
		return [false, false, false, false, false];
	}
}

export function saveSlotAutoModes(modes: boolean[]): void {
	write(STORAGE_KEYS.slotAutoModes, JSON.stringify(modes));
}

export function loadAutoManaReserve(): number {
	const raw = read(STORAGE_KEYS.autoManaReserve);
	const n = Math.floor(Number(raw));
	return Number.isFinite(n) ? Math.max(0, Math.min(MAX_MANA, n)) : 0;
}

export function saveAutoManaReserve(value: number): void {
	write(STORAGE_KEYS.autoManaReserve, String(value));
}

export function loadManaBonusEnabled(): boolean {
	const raw = read(STORAGE_KEYS.manaBonusEnabled);
	return raw === null ? true : raw !== 'false';
}

export function saveManaBonusEnabled(enabled: boolean): void {
	write(STORAGE_KEYS.manaBonusEnabled, enabled ? 'true' : 'false');
}

export function loadSelectedRunMode(): RunMode {
	return read(STORAGE_KEYS.runMode) === 'pure' ? 'pure' : 'assist';
}

export function saveSelectedRunMode(mode: RunMode): void {
	write(STORAGE_KEYS.runMode, mode);
}

export function loadLanguage(): Language | null {
	const raw = read(STORAGE_KEYS.language);
	return raw === 'en' || raw === 'ko' ? raw : null;
}

export function saveLanguage(lang: Language): void {
	write(STORAGE_KEYS.language, lang);
}

export function isTutorialSeen(): boolean {
	return read(STORAGE_KEYS.tutorialSeen) === 'seen';
}

export function markTutorialSeen(): void {
	write(STORAGE_KEYS.tutorialSeen, 'seen');
}

// 전체 초기화 — 레거시 clearAllStorage()의 스토리지 파트 (2693–2709행).
export function clearAllStorage(): void {
	for (const key of Object.values(STORAGE_KEYS)) remove(key);
}

export function deepClone<T>(obj: T): T {
	return JSON.parse(JSON.stringify(obj)) as T;
}
