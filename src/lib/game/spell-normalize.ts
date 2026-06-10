// 저장 데이터 검증/재계산 — Jesulkr_v1.5.html 2658–2671행 이식.
// localStorage 값을 신뢰하지 않고 로드할 때마다 좌표/타입을 검증하고 스탯을 재계산한다.
// 이 함수 덕분에 밸런스 패치 후에도 기존 저장 술식이 새 공식으로 갱신된다.
import { COMPONENT_TYPES, MAX_FRAME } from './constants';
import { calculateSpellStats, canPlaceComponent, dimensionsFor } from './spell-stats';
import type { ComponentType, Spell, SpellComponent } from './types';

export function clampInt(v: unknown, min: number, max: number): number {
	const n = Math.floor(Number(v));
	if (!Number.isFinite(n)) return min;
	return Math.max(min, Math.min(max, n));
}

// 레거시 저장 데이터의 type:"mana"는 red로 변환한다.
export function normalizeType(type: unknown): unknown {
	return type === 'mana' ? 'red' : type;
}

export function normalizeSpell(raw: unknown): Spell | null {
	const r = raw as Partial<Spell> | null | undefined;
	if (!r || !Array.isArray(r.components)) return null;
	const width = clampInt(r.width, 1, MAX_FRAME);
	const height = clampInt(r.height, 1, MAX_FRAME);
	const components: SpellComponent[] = [];
	for (let i = 0; i < r.components.length; i++) {
		const rc = r.components[i] as Partial<SpellComponent> | null;
		if (!rc) continue;
		const type = normalizeType(rc.type);
		if (!COMPONENT_TYPES.includes(type as ComponentType)) continue;
		const x = clampInt(rc.x, 0, MAX_FRAME - 1);
		const y = clampInt(rc.y, 0, MAX_FRAME - 1);
		const rotation = rc.rotation === 1 ? 1 : 0;
		const dim = dimensionsFor(type as ComponentType, rotation);
		const comp: SpellComponent = {
			id: Number.isFinite(Number(rc.id)) ? Number(rc.id) : i + 1,
			type: type as ComponentType,
			x,
			y,
			w: dim.w,
			h: dim.h,
			rotation: dim.rotation
		};
		if (canPlaceComponent(comp, components, width, height)) components.push(comp);
	}
	const stats = calculateSpellStats({ width, height, components });
	if (!stats.valid) return null;
	return {
		id: r.id || 'loaded_' + Date.now(),
		name: String(r.name || '이름 없는 술식').slice(0, 18),
		width,
		height,
		components,
		castTime: stats.castTime,
		manaCost: stats.manaCost,
		damage: stats.damage,
		aoeDamage: stats.aoeDamage || 0,
		breakdown: stats.breakdown
	};
}
