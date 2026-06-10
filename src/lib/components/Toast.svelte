<script lang="ts">
	import { t } from '$lib/i18n.svelte';
	import { ui } from '$lib/state/ui.svelte';
</script>

<!-- 토스트는 단일 엘리먼트를 재사용하고, 원문은 표시 시점에 번역한다 (레거시 1352행). -->
<div id="toast" class="{ui.toastVisible ? 'show' : ''} {ui.toastType}">{t(ui.toastText)}</div>
