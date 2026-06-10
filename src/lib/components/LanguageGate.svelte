<script lang="ts">
	import { maybeAutoShowTutorial } from '$lib/actions';
	import type { Language } from '$lib/game/types';
	import { i18n } from '$lib/i18n.svelte';

	function choose(lang: Language) {
		i18n.setLanguage(lang);
		maybeAutoShowTutorial();
	}
</script>

<div class="languageModal" role="dialog" aria-modal="true" aria-labelledby="languageTitle">
	<div class="languageBox">
		<div id="languageTitle" class="languageLogo">Jesulkr</div>
		<div class="languageSub">언어를 선택하세요.<br />Select your language.</div>
		<div class="languageButtons">
			<button type="button" onclick={() => choose('ko')}>한국어</button>
			<button type="button" onclick={() => choose('en')}>English</button>
		</div>
		<div class="languageFoot">
			처음 선택한 언어는 이 브라우저에 저장됩니다.<br />Your language choice is saved in this
			browser.
		</div>
	</div>
</div>
