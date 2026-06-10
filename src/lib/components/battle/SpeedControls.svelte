<script lang="ts">
	import type { ControlActionId } from '$lib/game/types';
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';

	const speeds = [1, 2, 4, 8] as const;
</script>

<div class="speedControls sideSpeedControls" aria-label={t('전투 속도')}>
	<span>{t('배속')}</span>
	{#each speeds as speed (speed)}
		<button
			class="speedBtn"
			class:active={gameState.battleSpeed === speed}
			type="button"
			title={t(speed + '배속 단축키: ') +
				gameState.getControlKeyLabel(('speed' + speed) as ControlActionId)}
			onclick={() => gameState.setBattleSpeed(speed)}
		>
			x{speed}
		</button>
	{/each}
</div>
