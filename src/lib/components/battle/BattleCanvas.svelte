<script lang="ts">
	import { CANVAS_H, CANVAS_W } from '$lib/game/constants';
	import { renderBattle } from '$lib/game/render-battle';
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';

	let canvas: HTMLCanvasElement | undefined = $state();

	// rAF + accumulator 고정 틱 루프 (레거시 loop(), 1311행).
	// 콜백 안의 상태 읽기는 비동기라 effect 의존성이 되지 않으므로 루프는 1회만 생성된다.
	$effect(() => {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		let raf = 0;
		let lastTime = 0;
		const loop = (time: number) => {
			if (!lastTime) lastTime = time;
			const dt = Math.min(0.1, (time - lastTime) / 1000);
			lastTime = time;
			gameState.advance(dt);
			renderBattle(ctx, gameState, t);
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	});

	// 표시 크기와 무관하게 논리 좌표(720×520)로 환산해 타겟을 지정한다 (레거시 1557행).
	function onCanvasClick(e: MouseEvent) {
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		const x = ((e.clientX - rect.left) * CANVAS_W) / rect.width;
		const y = ((e.clientY - rect.top) * CANVAS_H) / rect.height;
		gameState.canvasClick(x, y);
	}
</script>

<canvas
	id="battleCanvas"
	bind:this={canvas}
	width={CANVAS_W}
	height={CANVAS_H}
	onclick={onCanvasClick}
></canvas>
