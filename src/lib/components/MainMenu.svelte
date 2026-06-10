<script lang="ts">
	import { openTutorial } from '$lib/actions';
	import type { Language } from '$lib/game/types';
	import { i18n, t } from '$lib/i18n.svelte';
	import { ui } from '$lib/state/ui.svelte';

	// 레거시는 언어 변경 시 location.reload()가 필요했지만(치환 번역이 비가역적),
	// 지금은 모든 문자열이 한국어 원문에서 t()로 파생되므로 즉시 전환된다.
	function switchLang(lang: Language) {
		i18n.setLanguage(lang);
	}
</script>

<svelte:document onclick={() => (ui.mainMenuOpen = false)} />

<div class="mainMenuWrap" aria-label={t('메뉴')}>
	<button
		class="mainMenuBtn"
		type="button"
		onclick={(e) => {
			e.stopPropagation();
			ui.mainMenuOpen = !ui.mainMenuOpen;
		}}
	>
		{t('메뉴')}
	</button>
	{#if ui.mainMenuOpen}
		<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
		<div class="mainMenuPanel" onclick={(e) => e.stopPropagation()}>
			<div class="mainMenuTitle">{t('메뉴')}</div>
			<button
				type="button"
				onclick={() => {
					ui.mainMenuOpen = false;
					ui.keyCaptureTarget = null;
					ui.keySettingsOpen = true;
				}}
			>
				{t('키 설정')}
			</button>
			<button
				type="button"
				onclick={() => {
					ui.mainMenuOpen = false;
					openTutorial(0, false);
				}}
			>
				{t('튜토리얼')}
			</button>
			<div class="mainMenuLang">
				<div class="mainMenuLangLabel">{t('언어')}</div>
				<div class="mainMenuLangButtons">
					<button
						type="button"
						class:activeLang={i18n.language !== 'en'}
						onclick={() => switchLang('ko')}>{t('한국어')}</button
					>
					<button
						type="button"
						class:activeLang={i18n.language === 'en'}
						onclick={() => switchLang('en')}>English</button
					>
				</div>
			</div>
		</div>
	{/if}
</div>
