// 술식 계산 핵심 — Jesulkr_v1.5.html 2036–2134행을 그대로 이식한 순수 로직.
// 규칙 변경이 필요하면 이 파일과 constants.ts의 TOOL_DESCRIPTIONS를 같이 수정한다.
import { CORE_AOE_TARGET_LIMIT, TICK_SEC } from './constants';
import type { ComponentType, SpellComponent, SpellModel, SpellStats, Tool } from './types';

export function neighborCells(x: number, y: number): [number, number][] {
	return [
		[x + 1, y],
		[x - 1, y],
		[x, y + 1],
		[x, y - 1]
	];
}

export function componentAt(
	components: SpellComponent[],
	x: number,
	y: number
): SpellComponent | null {
	return components.find((c) => x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) || null;
}

export function componentsOverlap(a: SpellComponent, b: SpellComponent): boolean {
	return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function canPlaceComponent(
	comp: SpellComponent,
	components: SpellComponent[],
	width: number,
	height: number
): boolean {
	if (comp.x < 0 || comp.y < 0 || comp.x + comp.w > width || comp.y + comp.h > height) return false;
	for (const other of components) if (componentsOverlap(comp, other)) return false;
	return true;
}

export function dimensionsFor(
	type: ComponentType,
	rotation: number
): { w: number; h: number; rotation: 0 | 1 } {
	if (type === 'oval' || type === 'mixed2') {
		const r = rotation === 1 ? 1 : 0;
		return r ? { w: 1, h: 2, rotation: 1 } : { w: 2, h: 1, rotation: 0 };
	}
	if (type === 'kernel') return { w: 2, h: 2, rotation: 0 };
	if (type === 'mixedCore') return { w: 3, h: 3, rotation: 0 };
	return { w: 1, h: 1, rotation: 0 };
}

export function requiredMapForTool(tool: Tool): number {
	if (tool === 'blueGen' || tool === 'wire' || tool === 'mixed2') return 2;
	if (tool === 'mixedCore') return 3;
	return 1;
}

export function getSpellRequiredMap(
	spell: { components?: SpellComponent[] } | null | undefined
): number {
	let req = 1;
	for (const c of spell?.components || []) req = Math.max(req, requiredMapForTool(c.type));
	return req;
}

export interface WireGroup {
	ids: Set<number>;
	cells: Set<string>;
	components: Set<number>;
}

export interface ConnectionGraph {
	groups: WireGroup[];
	compGroups: Map<number, Set<number>>;
}

// [도선 규칙] 서로 붙은 도선을 하나의 네트워크로 묶고, 그 도선망에 닿은 부품들을 기록한다.
export function buildConnectionGraph(components: SpellComponent[]): ConnectionGraph {
	const wireMap = new Map<string, SpellComponent>();
	for (const c of components) if (c.type === 'wire') wireMap.set(c.x + ',' + c.y, c);
	const visited = new Set<number>();
	const groups: WireGroup[] = [];
	const compGroups = new Map<number, Set<number>>();
	for (const wire of components.filter((c) => c.type === 'wire')) {
		if (visited.has(wire.id)) continue;
		const q = [wire];
		const ids = new Set([wire.id]);
		const cells = new Set([wire.x + ',' + wire.y]);
		visited.add(wire.id);
		while (q.length) {
			const w = q.shift()!;
			for (const [nx, ny] of neighborCells(w.x, w.y)) {
				const other = wireMap.get(nx + ',' + ny);
				if (other && !visited.has(other.id)) {
					visited.add(other.id);
					ids.add(other.id);
					cells.add(other.x + ',' + other.y);
					q.push(other);
				}
			}
		}
		groups.push({ ids, cells, components: new Set() });
	}
	for (let gi = 0; gi < groups.length; gi++) {
		const group = groups[gi];
		for (const key of group.cells) {
			const [x, y] = key.split(',').map(Number);
			for (const [nx, ny] of neighborCells(x, y)) {
				const comp = componentAt(components, nx, ny);
				if (comp && comp.type !== 'wire') {
					group.components.add(comp.id);
					if (!compGroups.has(comp.id)) compGroups.set(comp.id, new Set());
					compGroups.get(comp.id)!.add(gi);
				}
			}
		}
	}
	return { groups, compGroups };
}

export function getDirectNeighborComponents(
	component: SpellComponent,
	components: SpellComponent[]
): SpellComponent[] {
	const result = new Map<number, SpellComponent>();
	const own = new Set<string>();
	for (let y = component.y; y < component.y + component.h; y++)
		for (let x = component.x; x < component.x + component.w; x++) own.add(x + ',' + y);
	for (let y = component.y; y < component.y + component.h; y++)
		for (let x = component.x; x < component.x + component.w; x++) {
			for (const [nx, ny] of neighborCells(x, y)) {
				if (own.has(nx + ',' + ny)) continue;
				const other = componentAt(components, nx, ny);
				if (other && other.id !== component.id) result.set(other.id, other);
			}
		}
	return [...result.values()];
}

// [마나 읽기 규칙] 직접 상하좌우 인접 + 같은 도선망에 연결된 부품을 모두 인접처럼 취급한다.
export function getConnectedComponents(
	component: SpellComponent,
	components: SpellComponent[],
	graph: ConnectionGraph,
	predicate: (c: SpellComponent) => boolean
): SpellComponent[] {
	const result = new Map<number, SpellComponent>();
	for (const other of getDirectNeighborComponents(component, components))
		if (predicate(other)) result.set(other.id, other);
	const groupIds = graph.compGroups.get(component.id);
	if (groupIds) {
		for (const gi of groupIds) {
			for (const compId of graph.groups[gi].components) {
				if (compId === component.id) continue;
				const other = components.find((c) => c.id === compId);
				if (other && predicate(other)) result.set(other.id, other);
			}
		}
	}
	return [...result.values()];
}

const CIRCUIT_TYPES: ComponentType[] = ['circle', 'oval', 'kernel', 'mixed2', 'mixedCore'];

// [계산 핵심] 술식의 마나 비용, 쿨타임, 일반 데미지와 특수 데미지를 한 번에 산출한다.
export function calculateSpellStats(model: SpellModel): SpellStats {
	const width = model.width,
		height = model.height,
		components = model.components || [];
	const graph = buildConnectionGraph(components);
	const redSources = components.filter((c) => c.type === 'red');
	const blueGens = components.filter((c) => c.type === 'blueGen');
	const activeBlueIds = new Set<number>();
	const breakdown: string[] = [];
	for (const b of blueGens) {
		const red = getConnectedComponents(b, components, graph, (c) => c.type === 'red').length;
		if (red >= 1) {
			activeBlueIds.add(b.id);
			breakdown.push('파란 마나 생성기 ' + b.id + ': 연결 빨간 마나 ' + red + '개 → 활성, 비용 +2');
		} else breakdown.push('파란 마나 생성기 ' + b.id + ': 연결 빨간 마나 없음 → 비활성');
	}
	let damage = 0,
		aoeDamage = 0;
	const circuits = components.filter((c) => CIRCUIT_TYPES.includes(c.type));
	for (const c of circuits) {
		const red = getConnectedComponents(c, components, graph, (x) => x.type === 'red').length;
		const blue = getConnectedComponents(
			c,
			components,
			graph,
			(x) => x.type === 'blueGen' && activeBlueIds.has(x.id)
		).length;
		let d = 0,
			label = '',
			detail = '';
		if (c.type === 'circle') {
			d = red;
			label = '1칸 회로';
			detail = '빨간 ' + red + '개 × 1';
		} else if (c.type === 'oval') {
			const groups = Math.floor(red / 2);
			d = groups * 5;
			label = '2칸 타원';
			detail = 'floor(빨간 ' + red + ' / 2) = ' + groups + '묶음 × 5';
		} else if (c.type === 'kernel') {
			const groups = Math.floor(red / 3);
			d = groups * 12;
			label = '2x2 핵';
			detail = 'floor(빨간 ' + red + ' / 3) = ' + groups + '묶음 × 12';
		} else if (c.type === 'mixed2') {
			const pairs = Math.min(red, blue);
			d = pairs * 8;
			label = '2칸 혼합 회로';
			detail = 'min(빨간 ' + red + ', 파란 ' + blue + ') = ' + pairs + '쌍 × 8';
		} else if (c.type === 'mixedCore') {
			const neighborCircles = getDirectNeighborComponents(c, components).filter(
				(x) => x.type === 'circle'
			);
			const activeCircleCount = neighborCircles.filter(
				(x) => getConnectedComponents(x, components, graph, (y) => y.type === 'red').length >= 1
			).length;
			const inactiveCircleCount = neighborCircles.length - activeCircleCount;
			const bluePairs = Math.floor(blue / 2);
			const groups = Math.min(red, bluePairs, activeCircleCount);
			d = groups * 60;
			if (groups > 0) aoeDamage += groups * 3;
			label = '9칸 혼합 핵';
			detail =
				'min(빨강 ' +
				red +
				', floor(파란 ' +
				blue +
				' / 2) = ' +
				bluePairs +
				', 인접 활성 1칸 회로 ' +
				activeCircleCount +
				') = ' +
				groups +
				'묶음 × (일반 60 + 분산 3)' +
				(groups > 0 ? ' / 일반 ' + d + ', 특수 분산 ' + groups * 3 : '') +
				(inactiveCircleCount > 0 ? ' / 비활성 1칸 회로 ' + inactiveCircleCount + '개 제외' : '');
		}
		damage += d;
		breakdown.push(label + ' ' + c.id + ': ' + detail + ' → ' + d);
	}
	if (circuits.length === 0) breakdown.push('회로가 없습니다.');
	if (aoeDamage > 0)
		breakdown.push(
			'특수 데미지: 분산 ' + aoeDamage + ' (기지에 가까운 적 최대 ' + CORE_AOE_TARGET_LIMIT + '개)'
		);
	breakdown.push('총 일반 데미지: ' + damage);
	const redCount = redSources.length,
		activeBlueCount = activeBlueIds.size,
		inactiveBlueCount = blueGens.length - activeBlueCount;
	const manaCost = redCount + activeBlueCount * 2;
	const castTime = width * height;
	return {
		castTime,
		seconds: castTime * TICK_SEC,
		manaCost,
		redCount,
		activeBlueCount,
		inactiveBlueCount,
		damage,
		aoeDamage,
		breakdown,
		valid: redCount >= 1 && circuits.length >= 1 && damage >= 1
	};
}
