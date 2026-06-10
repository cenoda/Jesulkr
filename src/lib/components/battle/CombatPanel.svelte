<script lang="ts">
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import BattleCanvas from './BattleCanvas.svelte';
</script>

<section class="panel combatPanel">
	<div class="panelTitle">
		<span>{t('전투 화면')}</span><em
			>{t('커스텀키: 술식 사용 / 클릭: 타겟 지정 / 발사시간 고정')}</em
		>
	</div>
	<BattleCanvas />
	<div class="battleButtons">
		<!-- 버튼 문구는 현재 키 설정값으로 자동 갱신된다 (레거시 renderControlButtonLabels). -->
		<button onclick={() => gameState.openDesigner()}>
			{t('설계 열기')} ({gameState.getControlKeyLabel('toggleDesign')})
		</button>
		<button onclick={() => gameState.togglePause()}
			>{t('일시정지')} ({gameState.getControlKeyLabel('pause')})</button
		>
		<button onclick={() => gameState.restartCurrentBattle()}>
			{t('전투 재시작')} ({gameState.getControlKeyLabel('restart')})
		</button>
		<button onclick={() => gameState.openMapSelect()}
			>{t('맵 선택')} ({gameState.getControlKeyLabel('mapSelect')})</button
		>
	</div>
</section>
