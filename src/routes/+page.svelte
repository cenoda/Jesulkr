<script lang="ts">
	import { onMount } from 'svelte';
	import { closeTutorial, maybeAutoShowTutorial, moveTutorial } from '$lib/actions';
	import Hud from '$lib/components/Hud.svelte';
	import LanguageGate from '$lib/components/LanguageGate.svelte';
	import MainMenu from '$lib/components/MainMenu.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import CombatPanel from '$lib/components/battle/CombatPanel.svelte';
	import SlotPanel from '$lib/components/battle/SlotPanel.svelte';
	import DesignerPanel from '$lib/components/designer/DesignerPanel.svelte';
	import KeySettingsModal from '$lib/components/modals/KeySettingsModal.svelte';
	import MapSelectModal from '$lib/components/modals/MapSelectModal.svelte';
	import TutorialModal from '$lib/components/modals/TutorialModal.svelte';
	import { i18n } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { ui } from '$lib/state/ui.svelte';

	let mounted = $state(false);

	onMount(() => {
		// localStorage 접근은 전부 여기서 — GitHub Pages 프리렌더 단계에는 스토리지가 없다.
		i18n.init();
		gameState.init();
		ui.updateMobileLayout();
		maybeAutoShowTutorial();
		mounted = true;
	});

	// 레거시 CSS는 body 클래스(mode-design/mode-play/mobile-layout 등)에 의존한다.
	$effect(() => {
		const b = document.body;
		b.classList.toggle('mode-design', gameState.state === 'design');
		b.classList.toggle('mode-play', gameState.state !== 'design');
		b.classList.toggle('mobile-layout', ui.mobileLayout);
		b.classList.toggle('map-modal-open', ui.mapModalOpen);
		b.classList.toggle('tutorial-open', ui.tutorialOpen);
	});

	// 키 캡처 처리 (레거시 handleKeyCapture, 2594행).
	function handleKeyCapture(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			ui.keyCaptureTarget = null;
			ui.toast('키 설정 취소');
			return;
		}
		const binding = gameState.eventToBinding(e);
		if (!binding) {
			ui.toast('이 키는 사용할 수 없습니다.', 'bad');
			return;
		}
		const target = ui.keyCaptureTarget;
		if (!target) return;
		const conflict = gameState.findBindingConflict(target, binding);
		if (conflict) {
			ui.toast('이미 ' + conflict + '에서 사용 중입니다.', 'bad');
			return;
		}
		gameState.setBindingForTarget(target, binding);
		ui.keyCaptureTarget = null;
		ui.toast(gameState.bindingNameForTarget(target) + ' 키: ' + binding.label, 'good');
	}

	// 전역 키 라우팅 — 모달 우선순위 체인을 레거시(onKeyDown, 1251행) 그대로 유지한다:
	// 키 캡처 > 키 설정 모달 > 튜토리얼 > 메인 메뉴 > 입력 필드 > 수정자 조합
	// > Escape > 슬롯 키(전투 중) > 공통 조작 키.
	function onKeyDown(e: KeyboardEvent) {
		if (ui.keyCaptureTarget) {
			e.preventDefault();
			e.stopPropagation();
			handleKeyCapture(e);
			return;
		}

		if (ui.keySettingsOpen) {
			e.preventDefault();
			e.stopPropagation();
			if (e.key === 'Escape') {
				ui.keyCaptureTarget = null;
				ui.keySettingsOpen = false;
			}
			return;
		}

		if (ui.tutorialOpen) {
			e.preventDefault();
			e.stopPropagation();
			if (e.key === 'Escape') closeTutorial();
			else if (e.key === 'ArrowLeft') moveTutorial(-1);
			else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') moveTutorial(1);
			return;
		}

		if (ui.mainMenuOpen) {
			e.preventDefault();
			e.stopPropagation();
			if (e.key === 'Escape') ui.mainMenuOpen = false;
			return;
		}

		const tag = document.activeElement && document.activeElement.tagName;
		if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag || '') && e.key !== 'Escape') return;
		if (e.ctrlKey || e.metaKey || e.altKey) return;

		if (e.key === 'Escape') {
			if (ui.mapModalOpen) {
				gameState.closeMapSelect();
				return;
			}
			if (gameState.state === 'design') {
				gameState.closeDesigner();
				return;
			}
		}

		const customSlot = gameState.getSlotIndexForEvent(e);
		if (customSlot !== -1 && gameState.state === 'battle') {
			e.preventDefault();
			gameState.castSlot(customSlot);
			return;
		}

		const action = gameState.getControlActionForEvent(e);
		if (action) {
			e.preventDefault();
			gameState.runControlAction(action);
		}
	}

	function onViewportChange() {
		ui.updateMobileLayout();
	}
</script>

<svelte:head>
	<title>Jesulkr</title>
	<meta name="description" content="Jesulkr — 술식 설계 디펜스 게임" />
</svelte:head>

<svelte:window
	onkeydown={onKeyDown}
	onresize={onViewportChange}
	onorientationchange={onViewportChange}
/>

{#if mounted && !i18n.language}
	<LanguageGate />
{/if}

<MainMenu />
<Hud />

<div class="layout">
	<CombatPanel />
	<SlotPanel />
</div>

{#if gameState.state === 'design'}
	<DesignerPanel />
{/if}

{#if ui.tutorialOpen}
	<TutorialModal />
{/if}
{#if ui.mapModalOpen}
	<MapSelectModal />
{/if}
{#if ui.keySettingsOpen}
	<KeySettingsModal />
{/if}

<Toast />
