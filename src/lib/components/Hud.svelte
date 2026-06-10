<script lang="ts">
	import { MAPS, MAX_MANA } from '$lib/game/constants';
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';

	const displayMap = $derived(
		(gameState.state === 'battle' ||
			gameState.state === 'paused' ||
			gameState.state === 'gameover') &&
			gameState.activeRunMapId
			? MAPS[gameState.activeRunMapId]
			: gameState.currentMap
	);
	const manaText = $derived(
		gameState.mana.toFixed(1) +
			' / ' +
			MAX_MANA +
			' (+' +
			gameState.getEffectiveManaRegen() +
			'/초)'
	);
</script>

<!-- 상단 HUD — 레거시 CSS가 display:none으로 숨기지만 마크업 충실도를 위해 유지한다. -->
<div class="hud">
	<div class="title">Jesulkr</div>
	<div class="hudItem">{t('점수')} <b>{gameState.score}</b></div>
	<div class="hudItem">{t('마나')} <b>{t(manaText)}</b></div>
	<div class="hudItem">{t('기지 HP')} <b>{Math.max(0, gameState.baseHp)}</b></div>
	<div class="hudItem">{t('생존')} <b>{t(Math.floor(gameState.survival) + '초')}</b></div>
	<div class="hudItem">{t('상태')} <b>{t(gameState.stateLabel())}</b></div>
	<div class="hudItem">{t('맵')} <b>{t(displayMap ? displayMap.shortName : '-')}</b></div>
</div>
