<script lang="ts">
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { emptyDeck } from '$lib/storage';

	let selectedDeck = $state(0);
	// 덱 선택/이름/언어가 바뀌면 기본값으로 재파생되고, 사용자가 입력하면 임시로 덮어쓴다.
	let deckName = $derived(gameState.getDeckDisplayName(selectedDeck));

	const deckStatus = $derived.by(() => {
		const deck = gameState.decks[selectedDeck] || emptyDeck();
		const count = deck.filter(Boolean).length;
		const current = gameState.slots.filter(Boolean).length;
		return (
			gameState.getDeckDisplayName(selectedDeck) +
			': ' +
			count +
			'/5 저장됨 · 현재 슬롯: ' +
			current +
			'/5'
		);
	});
</script>

<div class="deckControls designerDeckControls">
	<div class="deckHead"><b>{t('덱 관리')}</b><span>{t('5개 슬롯 묶음 10개 저장')}</span></div>
	<div class="deckRow deckNameRow">
		<select aria-label={t('덱 선택')} bind:value={selectedDeck}>
			{#each Array.from({ length: 10 }) as _, i (i)}
				<option value={i}>{gameState.getDeckDisplayName(i)}</option>
			{/each}
		</select>
		<input maxlength="18" placeholder={t('덱 이름')} bind:value={deckName} />
		<button type="button" onclick={() => gameState.saveDeckName(selectedDeck, deckName)}
			>{t('이름 저장')}</button
		>
	</div>
	<div class="deckRow">
		<button type="button" onclick={() => gameState.saveCurrentSlotsToDeck(selectedDeck, deckName)}>
			{t('현재 슬롯을 덱에 저장')}
		</button>
		<button type="button" onclick={() => gameState.loadDeckToSlots(selectedDeck)}
			>{t('덱 불러오기')}</button
		>
		<div class="small deckStatus">{t(deckStatus)}</div>
	</div>
</div>
