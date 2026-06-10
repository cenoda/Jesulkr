<script lang="ts">
	import { loadSpellFromSlot } from '$lib/actions';
	import { MAPS, MAX_MANA } from '$lib/game/constants';
	import { formatSpecialDamage } from '$lib/game/format';
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { ui } from '$lib/state/ui.svelte';
	import SpeedControls from './SpeedControls.svelte';

	// 전투/일시정지 중에는 실제 진행 중인 맵·모드를 표시한다 (레거시 updateHud, 1343행).
	const displayMap = $derived(
		(gameState.state === 'battle' ||
			gameState.state === 'paused' ||
			gameState.state === 'gameover') &&
			gameState.activeRunMapId
			? MAPS[gameState.activeRunMapId]
			: gameState.currentMap
	);
	const hudMode = $derived(
		gameState.state === 'battle' || gameState.state === 'paused'
			? gameState.activeRunMode || gameState.selectedRunMode
			: gameState.selectedRunMode
	);
	const manaText = $derived(
		gameState.mana.toFixed(1) +
			' / ' +
			MAX_MANA +
			' (+' +
			gameState.getEffectiveManaRegen() +
			'/초)'
	);
	const slotMode = $derived(
		gameState.state === 'battle' || gameState.state === 'paused'
			? gameState.activeRunMode || gameState.selectedRunMode
			: gameState.selectedRunMode
	);
	const pureMode = $derived(slotMode === 'pure');
	const inBattleView = $derived(
		gameState.state === 'battle' || gameState.state === 'paused' || gameState.state === 'gameover'
	);
	const slotTitle = $derived(
		inBattleView
			? ui.mobileLayout
				? '탭해서 발사'
				: '전투 중에는 슬롯 클릭으로 설계 화면을 열지 않습니다.'
			: '클릭하면 설계 화면으로 불러옵니다.'
	);

	function cooldownPct(i: number): number {
		const spell = gameState.slots[i];
		return spell && gameState.cooldowns[i] > 0
			? Math.min(100, (gameState.cooldowns[i] / Math.max(1, spell.castTime)) * 100)
			: 0;
	}

	function onSlotClick(i: number) {
		// 빈 슬롯은 레거시처럼 무반응 (레거시는 spell 있는 카드에만 핸들러를 달았다, 1688행).
		if (!gameState.slots[i]) return;
		if (gameState.state === 'battle') {
			// 모바일에서는 탭으로 발사, PC에서는 전투 중 슬롯 클릭을 무시한다 (레거시 1688행).
			if (ui.mobileLayout) gameState.castSlot(i);
			return;
		}
		if (gameState.state === 'paused' || gameState.state === 'gameover') return;
		loadSpellFromSlot(i);
	}

	function onAutoReserveInput(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		gameState.setAutoManaReserve(Number(input.value));
		input.value = String(gameState.autoManaReserve);
	}
</script>

<aside class="panel slotPanel">
	<!-- PC 전투 화면에서는 배속 줄을 가장 위에, HUD를 그 아래에 둔다 (레거시 레이아웃 계약). -->
	<div class="sideBattleControls">
		<SpeedControls />
	</div>
	<div class="battleTopHud">
		<div>
			{t('맵')}
			<b
				>{t(
					(displayMap ? displayMap.shortName : '-') + ' · ' + gameState.getRunModeLabel(hudMode)
				)}</b
			>
		</div>
		<div>{t('점수')} <b>{gameState.score}</b></div>
		<div>{t('마나')} <b>{t(manaText)}</b></div>
		<div>{t('기지 HP')} <b>{Math.max(0, gameState.baseHp)}</b></div>
	</div>
	<label
		class="autoReserveControl"
		title={t('자동 발사는 사용 후 마나가 이 값보다 낮아지면 대기합니다.')}
	>
		<b>{t('자동 마나 보존')}</b>
		<input
			type="number"
			min="0"
			max={MAX_MANA}
			step="1"
			value={gameState.autoManaReserve}
			oninput={onAutoReserveInput}
		/>
		<span>{t('자동 발사는 사용 후 마나가 이 값 미만이면 대기합니다. 기본값 0.')}</span>
	</label>
	<div class="panelTitle">
		<span>{t('술식 슬롯')}</span><em>{t('마나 / 일반 / 특수 / 쿨타임만 표시')}</em>
	</div>
	<div class="slots">
		{#each gameState.slots as spell, i (i)}
			<div
				class="slot"
				class:empty={!spell}
				title={spell ? t(slotTitle) : undefined}
				role="button"
				tabindex="-1"
				onclick={() => onSlotClick(i)}
				onkeydown={() => {}}
			>
				<div class="slotHead">
					<div class="keyBadge">{gameState.getSlotKeyLabel(i)}</div>
					<div class="slotName">{spell ? t(spell.name) : t('비어 있음')}</div>
				</div>
				{#if spell}
					<div class="slotStats">
						<div><span>{t('쿨타임')}</span><b>{t(spell.castTime + '틱')}</b></div>
						<div><span>{t('마나')}</span><b>{spell.manaCost}</b></div>
						<div><span>{t('일반')}</span><b>{spell.damage}</b></div>
						<div>
							<span>{t('특수')}</span><b class="specialValue">{t(formatSpecialDamage(spell))}</b>
						</div>
					</div>
					<div class="slotModeRow">
						{#if pureMode}
							<span>{t('발사 방식')}</span><span class="manualOnlyBadge">{t('수동 모드')}</span>
						{:else}
							<span>{t('발사 방식')}</span>
							<button
								class="autoSwitch"
								class:on={gameState.slotAutoModes[i]}
								type="button"
								title={t('쿨타임 종료 시 즉시 발사')}
								onclick={(e) => {
									e.stopPropagation();
									gameState.toggleSlotAuto(i);
								}}
							>
								{t(gameState.slotAutoModes[i] ? '자동' : '수동')}
							</button>
						{/if}
					</div>
				{:else}
					<div class="small">{t('설계 화면에서 직접 만든 술식을 저장하세요.')}</div>
				{/if}
				<div class="cooldown" style:width="{cooldownPct(i)}%"></div>
			</div>
		{/each}
	</div>
</aside>
