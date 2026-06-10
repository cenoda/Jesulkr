// 설계기 상태 — Jesulkr_v1.5.html의 designer 객체(1037행)와 배치/삭제/회전 로직 이식.
// 스탯은 $derived라 부품이 바뀌면 자동 재계산된다 (레거시 renderDesignerStats 수동 호출 대체).
import { MAX_FRAME } from '../game/constants';
import { calculateSpellStats, canPlaceComponent, dimensionsFor } from '../game/spell-stats';
import type { ComponentType, Spell, SpellComponent, SpellStats, Tool } from '../game/types';
import { deepClone } from '../storage';

export class DesignerState {
	width = $state(2);
	height = $state(2);
	components = $state<SpellComponent[]>([]);
	tool = $state<Tool>('red');
	rotation = $state<0 | 1>(0);
	nextId = 1;
	previewX = $state<number | null>(null);
	previewY = $state<number | null>(null);
	spellName = $state('');
	saveSlotIndex = $state(0);

	stats: SpellStats = $derived(
		calculateSpellStats({ width: this.width, height: this.height, components: this.components })
	);

	// [배치 기준] 마우스 위치를 부품 전체의 중심으로 보고 top-left를 계산한다.
	// 홀수 크기(3x3)는 가운데 칸에, 짝수 크기(1x2/2x2)는 마우스가 위치한 절반에 따라 스냅된다.
	createComponentFromGridCoord(type: ComponentType, gx: number, gy: number): SpellComponent {
		const dim = dimensionsFor(type, this.rotation);
		const x = Math.round(gx - dim.w / 2);
		const y = Math.round(gy - dim.h / 2);
		return { id: this.nextId, type, x, y, w: dim.w, h: dim.h, rotation: dim.rotation };
	}

	canPlace(comp: SpellComponent): boolean {
		return canPlaceComponent(comp, this.components, this.width, this.height);
	}

	place(comp: SpellComponent): void {
		this.components.push(comp);
		this.nextId++;
	}

	componentAtPixel(
		localX: number,
		localY: number,
		pos: (n: number) => number,
		pieceSize: (n: number) => number
	) {
		// 큰 부품은 타일 사이 GAP까지 시각적으로 차지하므로 픽셀 사각형으로 판정한다 (레거시 1958행).
		for (let i = this.components.length - 1; i >= 0; i--) {
			const c = this.components[i];
			const left = pos(c.x),
				top = pos(c.y),
				right = left + pieceSize(c.w),
				bottom = top + pieceSize(c.h);
			if (localX >= left && localX <= right && localY >= top && localY <= bottom) return c;
		}
		return null;
	}

	removeComponentById(id: number): void {
		this.components = this.components.filter((c) => c.id !== id);
	}

	removeComponentAt(x: number, y: number): boolean {
		const before = this.components.length;
		this.components = this.components.filter(
			(c) => !(x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h)
		);
		return this.components.length !== before;
	}

	rotate(): void {
		this.rotation = this.rotation === 0 ? 1 : 0;
	}

	setFrameWidth(width: number): boolean {
		this.width = Math.max(1, Math.min(MAX_FRAME, Math.floor(width) || 1));
		return this.trimToFrame();
	}

	setFrameHeight(height: number): boolean {
		this.height = Math.max(1, Math.min(MAX_FRAME, Math.floor(height) || 1));
		return this.trimToFrame();
	}

	// 프레임 축소 시 밖으로 벗어난 부품을 제거한다. 제거가 있었으면 true.
	trimToFrame(): boolean {
		const before = this.components.length;
		this.components = this.components.filter(
			(c) => c.x + c.w <= this.width && c.y + c.h <= this.height
		);
		return before !== this.components.length;
	}

	clear(): void {
		this.components = [];
		this.spellName = '';
	}

	clearPreview(): void {
		this.previewX = null;
		this.previewY = null;
	}

	loadSpell(spell: Spell, slotIndex: number): void {
		this.width = spell.width;
		this.height = spell.height;
		this.components = deepClone(spell.components);
		this.nextId = 1 + this.components.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0);
		this.spellName = spell.name;
		this.saveSlotIndex = slotIndex;
	}

	// 현재 설계로 Spell 객체를 만든다 (검증은 호출부에서 stats.valid + 해금 검사로 수행).
	buildSpell(): Spell {
		const stats = this.stats;
		const name = (this.spellName || '').trim() || '이름 없는 술식';
		return {
			id: 'spell_' + Date.now(),
			name,
			width: this.width,
			height: this.height,
			components: deepClone(this.components),
			castTime: stats.castTime,
			manaCost: stats.manaCost,
			damage: stats.damage,
			aoeDamage: stats.aoeDamage || 0,
			breakdown: stats.breakdown
		};
	}
}

export const designer = new DesignerState();
