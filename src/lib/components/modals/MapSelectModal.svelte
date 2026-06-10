<script lang="ts">
	import { MANA_BONUS_STAR_COUNT, MAPS, STAR_THRESHOLDS } from '$lib/game/constants';
	import { getMapRecord } from '$lib/game/records';
	import type { MapDef } from '$lib/game/types';
	import { i18n, t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';

	let unlockCode = $state('');

	const totalStars = $derived(gameState.totalStarsWithLiveRun());
	const regen = $derived(gameState.getEffectiveManaRegen());
	const bonusReady = $derived(totalStars >= MANA_BONUS_STAR_COUNT);
	const bonusState = $derived(bonusReady ? (gameState.manaBonusEnabled ? 'ON' : 'OFF') : '미해금');

	function tryUnlock() {
		if (gameState.tryUnlockAllMaps(unlockCode)) unlockCode = '';
	}

	function startOnMap(map: MapDef) {
		gameState.currentMap = map;
		gameState.closeMapSelect();
		gameState.startBattle();
	}
</script>

<div class="mapModal">
	<div class="mapBox">
		<div class="panelTitle">
			<span>{t('맵 선택')}</span><em>{t('별 1개 이상이면 다음 맵 해금')}</em>
			<div class="mapStarSummary">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 앱이 생성한 문자열 (번역 테이블 호환 형식) -->
				{@html t(
					'★ ' +
						totalStars +
						'/9<br><span>별 ' +
						MANA_BONUS_STAR_COUNT +
						'개 → 초당 마나 +4 보너스 · 현재 ' +
						regen +
						'/초 (' +
						bonusState +
						')</span>'
				)}
			</div>
			<button
				class="manaBonusToggle"
				class:off={bonusReady && !gameState.manaBonusEnabled}
				type="button"
				disabled={!bonusReady}
				onclick={() => gameState.toggleManaBonus()}
			>
				{t(
					bonusReady
						? '마나 보너스 ' + (gameState.manaBonusEnabled ? 'ON' : 'OFF')
						: '마나 보너스 잠김'
				)}
			</button>
			<button onclick={() => gameState.closeMapSelect()}>{t('닫기')}</button>
		</div>
		<div class="unlockCodeRow">
			<span>{t('테스트 해금 비밀번호')}</span>
			<input
				type="password"
				inputmode="numeric"
				placeholder="1111"
				bind:value={unlockCode}
				onkeydown={(e) => {
					if (e.key === 'Enter') tryUnlock();
				}}
			/>
			<button onclick={tryUnlock}>{t('모든 맵 해금')}</button>
		</div>
		<div class="runModeRow">
			<span>{t('기록 모드')}</span>
			<button
				class="runModeBtn"
				class:active={gameState.selectedRunMode === 'assist'}
				type="button"
				onclick={() => gameState.setSelectedRunMode('assist')}
			>
				{t('자동 모드')}
			</button>
			<button
				class="runModeBtn"
				class:active={gameState.selectedRunMode === 'pure'}
				type="button"
				onclick={() => gameState.setSelectedRunMode('pure')}
			>
				{t('수동 모드')}
			</button>
			<div class="modeNote">
				{t(
					'별/맵 해금 조건은 자동 모드 기록으로도 달성됩니다. 수동 모드 기록은 별도로 저장됩니다.'
				)}
			</div>
		</div>
		<div class="mapCards">
			{#each [1, 2, 3] as i (i)}
				{@const map = MAPS[i]!}
				{@const unlocked = gameState.isMapUnlockedById(i)}
				{@const isActive = gameState.currentMap && gameState.currentMap.id === i}
				{@const assistRec = getMapRecord(gameState.records, i, 'assist')}
				{@const pureRec = getMapRecord(gameState.records, i, 'pure')}
				{@const stars = gameState.getMapStarsById(i)}
				{@const thresholds = STAR_THRESHOLDS[i] || []}
				{@const canStart = unlocked && gameState.hasSavedSpell()}
				<div class="mapCard" class:active={isActive} class:locked={!unlocked}>
					<h3>{t(map.name)}</h3>
					<div class="mapDesc">{t(map.desc)}</div>
					<div class="mapUnlock">
						{t('상태')} <b>{t(unlocked ? '해금됨' : gameState.getUnlockTextById(i))}</b>
					</div>
					<div class="mapRecordGrid">
						<div class="mapRecord">
							<span class="recordLabel">{t('자동 모드 최고 기록')}</span><br />
							<b>{assistRec.score.toLocaleString()}</b>{t('점')} · {i18n.formatTime(
								assistRec.time
							)}<br />
							<span class="starLine">
								{#each [1, 2, 3] as s (s)}{#if s <= stars}★{:else}<span class="starOff">☆</span
										>{/if}{/each}
							</span>
						</div>
						<div class="mapRecord">
							<span class="recordLabel">{t('수동 모드 최고 기록')}</span><br />
							<b>{pureRec.score.toLocaleString()}</b>{t('점')} · {i18n.formatTime(pureRec.time)}
						</div>
					</div>
					<div class="mapThreshold">
						{t('별 조건')}<br />
						★1 {thresholds[0].toLocaleString()}{t('점')} · ★2 {thresholds[1].toLocaleString()}{t(
							'점'
						)} · ★3
						{thresholds[2].toLocaleString()}{t('점')}
					</div>
					<button
						class={unlocked ? 'good' : ''}
						disabled={!canStart}
						onclick={() => canStart && startOnMap(map)}
					>
						{t(
							!unlocked
								? '잠김'
								: gameState.hasSavedSpell()
									? gameState.getRunModeLabel(gameState.selectedRunMode) + '로 전투 시작'
									: '술식 필요'
						)}
					</button>
				</div>
			{/each}
		</div>
	</div>
</div>
