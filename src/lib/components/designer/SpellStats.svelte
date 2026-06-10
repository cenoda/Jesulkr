<script lang="ts">
	import { HIT_DELAY_TICKS, TICK_SEC } from '$lib/game/constants';
	import { formatSpecialDamage } from '$lib/game/format';
	import { t } from '$lib/i18n.svelte';
	import { designer } from '$lib/state/designer.svelte';
	import { gameState } from '$lib/state/game.svelte';

	const stats = $derived(designer.stats);
	const dpm = $derived(stats.manaCost > 0 ? (stats.damage / stats.manaCost).toFixed(2) : '-');
	const dpt = $derived(stats.castTime > 0 ? (stats.damage / stats.castTime).toFixed(2) : '-');
	const lockedNames = $derived(gameState.getLockedToolNames(designer.components));
	const saveText = $derived(
		lockedNames.length ? '해금 필요' : stats.valid ? '저장 가능' : '저장 불가'
	);
	const lines = $derived.by(() => {
		const result = stats.breakdown.slice();
		if (lockedNames.length) result.push('해금되지 않은 부품: ' + lockedNames.join(', '));
		return result;
	});
</script>

<div class="statsBox">
	<div class="statGrid">
		<div class="statCard">
			<span>{t('쿨타임')}</span><b>{stats.castTime}</b>
			<div class="small">
				{t(
					'발사 ' +
						(HIT_DELAY_TICKS * TICK_SEC).toFixed(2) +
						'초 / 쿨 ' +
						stats.seconds.toFixed(2) +
						'초'
				)}
			</div>
		</div>
		<div class="statCard">
			<span>{t('마나 비용')}</span><b>{stats.manaCost}</b>
			<div class="small">
				{t('빨강 ' + stats.redCount + ' + 파랑추가 ' + stats.activeBlueCount * 2)}
			</div>
		</div>
		<div class="statCard">
			<span>{t('일반 데미지')}</span><b>{stats.damage}</b>
			<div class="small">{t(saveText)}</div>
		</div>
		<div class="statCard">
			<span>{t('특수 데미지')}</span><b>{t(formatSpecialDamage(stats))}</b>
		</div>
		<div class="statCard"><span>{t('일반 / 마나')}</span><b>{dpm}</b></div>
		<div class="statCard"><span>{t('일반 / 쿨타임')}</span><b>{dpt}</b></div>
		<div class="statCard">
			<span>{t('파란 마나')}</span><b>{stats.activeBlueCount}</b>
			<div class="small">{t('비활성 ' + stats.inactiveBlueCount)}</div>
		</div>
	</div>
	<div class="breakdown">{t(lines.join('\n'))}</div>
</div>
