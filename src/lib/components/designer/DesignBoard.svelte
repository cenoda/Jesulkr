<script lang="ts">
	import { CELL, GAP } from '$lib/game/constants';
	import type { ComponentType, SpellComponent } from '$lib/game/types';
	import { designer } from '$lib/state/designer.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { ui } from '$lib/state/ui.svelte';

	let boardEl: HTMLDivElement | undefined = $state();
	let wrapEl: HTMLDivElement | undefined = $state();
	let resizeTick = $state(0);

	function boardSize(n: number): number {
		return n * CELL + (n - 1) * GAP;
	}
	function pos(n: number): number {
		return n * (CELL + GAP);
	}
	function pieceSize(n: number): number {
		return n * CELL + (n - 1) * GAP;
	}

	const ghost = $derived.by((): { comp: SpellComponent; valid: boolean } | null => {
		if (designer.previewX === null || designer.previewY === null) return null;
		if (designer.tool === 'eraser') return null;
		if (!gameState.isToolUnlocked(designer.tool)) return null;
		const comp = designer.createComponentFromGridCoord(
			designer.tool as ComponentType,
			designer.previewX,
			designer.previewY
		);
		return { comp, valid: designer.canPlace(comp) };
	});

	const ghostCells = $derived.by(() => {
		if (!ghost) return [];
		const cells: { x: number; y: number }[] = [];
		for (let yy = ghost.comp.y; yy < ghost.comp.y + ghost.comp.h; yy++) {
			for (let xx = ghost.comp.x; xx < ghost.comp.x + ghost.comp.w; xx++) {
				if (xx < 0 || yy < 0 || xx >= designer.width || yy >= designer.height) continue;
				cells.push({ x: xx, y: yy });
			}
		}
		return cells;
	});

	// [설계 입력] 타일 사이 GAP 위에 커서가 있어도 중심 기준 배치가 되도록
	// 개별 타일이 아니라 board 전체에서 좌표를 읽는다 (레거시 1218행 주석).
	function getBoardLocal(e: { clientX: number; clientY: number }): { x: number; y: number } | null {
		if (!boardEl) return null;
		const rect = boardEl.getBoundingClientRect();
		if (!rect.width || !rect.height) return null;
		const bw = boardSize(designer.width),
			bh = boardSize(designer.height);
		const localX = ((e.clientX - rect.left) * bw) / rect.width;
		const localY = ((e.clientY - rect.top) * bh) / rect.height;
		if (localX < 0 || localY < 0 || localX > bw || localY > bh) return null;
		return { x: localX, y: localY };
	}

	// 타일 내부는 0~1, 타일 사이 GAP은 다음 타일 경계(1.0)로 취급한다 — 짝수 크기 부품 스냅의 핵심.
	function gridCoordFromLocal(local: number): number {
		const step = CELL + GAP;
		const i = Math.floor(local / step);
		const inside = local - i * step;
		const frac = Math.max(0, Math.min(1, inside / CELL));
		return i + frac;
	}

	function getGridCoord(e: {
		clientX: number;
		clientY: number;
	}): { gx: number; gy: number } | null {
		const local = getBoardLocal(e);
		if (!local) return null;
		return { gx: gridCoordFromLocal(local.x), gy: gridCoordFromLocal(local.y) };
	}

	function getNearestCell(e: {
		clientX: number;
		clientY: number;
	}): { x: number; y: number } | null {
		const local = getBoardLocal(e);
		if (!local) return null;
		const step = CELL + GAP;
		const x = Math.max(0, Math.min(designer.width - 1, Math.round((local.x - CELL / 2) / step)));
		const y = Math.max(0, Math.min(designer.height - 1, Math.round((local.y - CELL / 2) / step)));
		return { x, y };
	}

	function invalidBoard() {
		if (boardEl) {
			boardEl.classList.remove('invalidShake');
			void boardEl.offsetWidth;
			boardEl.classList.add('invalidShake');
		}
		ui.toast('그 위치에는 배치할 수 없습니다.', 'bad');
	}

	function placeAtPointer(e: { clientX: number; clientY: number }, notify: boolean): boolean {
		if (!gameState.isToolUnlocked(designer.tool)) {
			if (notify) ui.toast('이 부품은 아직 해금되지 않았습니다.', 'bad');
			return false;
		}
		const coord = getGridCoord(e);
		if (!coord) {
			if (notify) invalidBoard();
			return false;
		}
		const comp = designer.createComponentFromGridCoord(
			designer.tool as ComponentType,
			coord.gx,
			coord.gy
		);
		const key =
			comp.type + ':' + comp.x + ',' + comp.y + ':' + comp.w + 'x' + comp.h + ':' + comp.rotation;
		// 드래그 연속 배치 중 같은 위치는 조용히 건너뛴다 (레거시 1902행).
		if (gameState.placingDrag && gameState.lastDragPlaceKey === key) return false;
		gameState.lastDragPlaceKey = key;
		if (!designer.canPlace(comp)) {
			if (notify) invalidBoard();
			return false;
		}
		designer.place(comp);
		return true;
	}

	function eraseAtPointer(e: { clientX: number; clientY: number }, notify: boolean): boolean {
		const local = getBoardLocal(e);
		if (local) {
			const comp = designer.componentAtPixel(local.x, local.y, pos, pieceSize);
			if (comp) {
				designer.removeComponentById(comp.id);
				return true;
			}
		}
		const cell = getNearestCell(e);
		if (cell && designer.removeComponentAt(cell.x, cell.y)) return true;
		if (notify) invalidBoard();
		return false;
	}

	function updatePreview(e: { clientX: number; clientY: number } | null) {
		if (gameState.state !== 'design') return;
		if (!e || designer.tool === 'eraser') {
			designer.clearPreview();
			return;
		}
		const coord = getGridCoord(e);
		if (!coord) {
			designer.clearPreview();
			return;
		}
		if (designer.previewX === coord.gx && designer.previewY === coord.gy) return;
		designer.previewX = coord.gx;
		designer.previewY = coord.gy;
	}

	function onMouseDown(e: MouseEvent) {
		if (gameState.state !== 'design') return;
		const target = e.target as HTMLElement | null;
		if (target && target.closest && target.closest('button,input,select')) return;

		// 우클릭은 현재 도구와 상관없이 즉시 삭제한다.
		if (e.button === 2) {
			e.preventDefault();
			eraseAtPointer(e, true);
			return;
		}
		if (e.button !== 0) return;
		e.preventDefault();

		if (designer.tool === 'eraser') {
			gameState.erasingDrag = true;
			eraseAtPointer(e, true);
			return;
		}

		// [드래그 배치] 모든 배치 도구는 누른 채 움직이면 연속 배치된다.
		gameState.placingDrag = true;
		gameState.lastDragPlaceKey = null;
		placeAtPointer(e, true);
	}

	function onMouseMove(e: MouseEvent) {
		if (gameState.state !== 'design') return;
		if (gameState.erasingDrag && designer.tool === 'eraser') {
			eraseAtPointer(e, false);
			return;
		}
		if (gameState.placingDrag && designer.tool !== 'eraser') {
			placeAtPointer(e, false);
			updatePreview(e);
			return;
		}
		updatePreview(e);
	}

	function endDrag() {
		gameState.erasingDrag = false;
		gameState.placingDrag = false;
		gameState.lastDragPlaceKey = null;
	}

	// 휠/터치는 preventDefault가 필요해 non-passive 리스너로 직접 등록한다
	// (Svelte 5는 wheel/touch 이벤트 속성을 passive로 등록한다).
	$effect(() => {
		const board = boardEl;
		if (!board) return;

		const onWheel = (e: WheelEvent) => {
			if (gameState.state !== 'design') return;
			e.preventDefault();
			designer.rotate(); // 휠 회전은 토스트 없이 (레거시 rotateTool(silent=true))
		};

		const touchToPseudoMouse = (ev: TouchEvent) => {
			const t = (ev.touches && ev.touches[0]) || (ev.changedTouches && ev.changedTouches[0]);
			if (!t) return null;
			return { clientX: t.clientX, clientY: t.clientY };
		};
		const onTouchStart = (ev: TouchEvent) => {
			if (!ui.mobileLayout || gameState.state !== 'design') return;
			if (!ev.touches || ev.touches.length !== 1) return;
			const pseudo = touchToPseudoMouse(ev);
			if (!pseudo) return;
			ev.preventDefault();
			if (designer.tool === 'eraser') {
				gameState.erasingDrag = true;
				eraseAtPointer(pseudo, true);
				return;
			}
			gameState.placingDrag = true;
			gameState.lastDragPlaceKey = null;
			placeAtPointer(pseudo, true);
		};
		const onTouchMove = (ev: TouchEvent) => {
			if (!ui.mobileLayout || gameState.state !== 'design') return;
			if (!ev.touches || ev.touches.length !== 1) return;
			const pseudo = touchToPseudoMouse(ev);
			if (!pseudo) return;
			ev.preventDefault();
			if (gameState.erasingDrag && designer.tool === 'eraser') {
				eraseAtPointer(pseudo, false);
				return;
			}
			if (gameState.placingDrag && designer.tool !== 'eraser') {
				// 터치 드래그 배치 중에도 고스트/셀 힌트를 갱신한다 (레거시 1889–1893행과 동일).
				placeAtPointer(pseudo, false);
				updatePreview(pseudo);
			}
		};

		board.addEventListener('wheel', onWheel, { passive: false });
		board.addEventListener('touchstart', onTouchStart, { passive: false });
		board.addEventListener('touchmove', onTouchMove, { passive: false });
		board.addEventListener('touchend', endDrag, { passive: true });
		board.addEventListener('touchcancel', endDrag, { passive: true });
		return () => {
			board.removeEventListener('wheel', onWheel);
			board.removeEventListener('touchstart', onTouchStart);
			board.removeEventListener('touchmove', onTouchMove);
			board.removeEventListener('touchend', endDrag);
			board.removeEventListener('touchcancel', endDrag);
		};
	});

	// [모바일 스케일] 11×11 프레임이 화면에 들어가도록 설계판을 scale로 축소한다
	// (레거시 모바일 안정성 패치 applyMobileDesignerScale, 2765행).
	const boardScale = $derived.by(() => {
		void resizeTick;
		if (!ui.mobileLayout || gameState.state !== 'design' || !wrapEl) return 1;
		const fullW = boardSize(designer.width);
		const available = Math.max(220, wrapEl.clientWidth - 12);
		return Math.min(1, available / Math.max(1, fullW));
	});
</script>

<svelte:window onmouseup={endDrag} onresize={() => resizeTick++} />

<div class="boardWrap" bind:this={wrapEl}>
	<div
		class="designBoard"
		bind:this={boardEl}
		role="grid"
		tabindex="-1"
		style:width="{boardSize(designer.width)}px"
		style:height="{boardSize(designer.height)}px"
		style:transform={boardScale < 1 ? `scale(${boardScale.toFixed(4)})` : ''}
		style:transform-origin={boardScale < 1 ? 'top center' : ''}
		style:margin-bottom={boardScale < 1
			? `${(-(boardSize(designer.height) * (1 - boardScale))).toFixed(1)}px`
			: ''}
		onmousedown={onMouseDown}
		onmousemove={onMouseMove}
		onmouseleave={() => designer.clearPreview()}
		oncontextmenu={(e) => e.preventDefault()}
	>
		{#each Array.from({ length: designer.height }) as _, y (y)}
			{#each Array.from({ length: designer.width }) as _2, x (x)}
				<div
					class="gridCell"
					style:left="{pos(x)}px"
					style:top="{pos(y)}px"
					style:width="{CELL}px"
					style:height="{CELL}px"
				></div>
			{/each}
		{/each}
		{#each designer.components as c (c.id)}
			<div
				class="piece {c.type} {c.h > c.w ? 'vertical' : 'horizontal'}"
				style:left="{pos(c.x)}px"
				style:top="{pos(c.y)}px"
				style:width="{pieceSize(c.w)}px"
				style:height="{pieceSize(c.h)}px"
			></div>
		{/each}
		{#if ghost}
			{#each ghostCells as cell (cell.x + ',' + cell.y)}
				<div
					class="placementCellHint"
					class:invalid={!ghost.valid}
					style:left="{pos(cell.x)}px"
					style:top="{pos(cell.y)}px"
					style:width="{CELL}px"
					style:height="{CELL}px"
				></div>
			{/each}
			<div
				class="piece placementGhost {ghost.comp.type} {ghost.comp.h > ghost.comp.w
					? 'vertical'
					: 'horizontal'}"
				class:invalid={!ghost.valid}
				style:left="{pos(ghost.comp.x)}px"
				style:top="{pos(ghost.comp.y)}px"
				style:width="{pieceSize(ghost.comp.w)}px"
				style:height="{pieceSize(ghost.comp.h)}px"
			></div>
		{/if}
	</div>
</div>
