<script lang="ts">
	import { CONTROL_ACTIONS } from '$lib/game/constants';
	import type { BindingTarget } from '$lib/game/types';
	import { t } from '$lib/i18n.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { ui } from '$lib/state/ui.svelte';

	function close() {
		ui.keyCaptureTarget = null;
		ui.keySettingsOpen = false;
	}

	function startCapture(target: BindingTarget) {
		ui.keyCaptureTarget = target;
		ui.toast(gameState.bindingNameForTarget(target) + '에 지정할 키를 누르세요. Esc로 취소');
	}

	function isCapturing(target: BindingTarget): boolean {
		const cap = ui.keyCaptureTarget;
		if (!cap || cap.type !== target.type) return false;
		return (
			(target.type === 'slot' && cap.type === 'slot' && cap.index === target.index) ||
			(target.type === 'control' && cap.type === 'control' && cap.id === target.id)
		);
	}
</script>

{#snippet keyRow(name: string, desc: string, label: string, target: BindingTarget)}
	<div class="keySettingRow">
		<span>{t(name)}<small>{t(desc)}</small></span>
		<button
			type="button"
			class:capturing={isCapturing(target)}
			title={t('클릭 후 새 단축키를 누르세요.')}
			onclick={() => startCapture(target)}
		>
			{isCapturing(target) ? t('입력...') : label}
		</button>
	</div>
{/snippet}

<div class="keySettingsModal">
	<div class="keySettingsBox">
		<div class="panelTitle">
			<span>{t('키 설정')}</span><em
				>{t('술식, 설계 전환, 정지, 재시작, 배속을 모두 여기서 설정')}</em
			>
			<button onclick={close}>{t('닫기')}</button>
		</div>
		<div class="small">
			{t(
				'버튼을 누른 뒤 원하는 키를 입력하세요. Esc는 취소입니다. 같은 키를 두 기능에 중복 지정할 수 없습니다.'
			)}
		</div>
		<div class="keySettingsGrid">
			<div class="keySettingSection">
				<h3>{t('술식 슬롯')}</h3>
				<div class="keySettingRows">
					{#each Array.from({ length: 5 }) as _, i (i)}
						{@render keyRow(
							'슬롯 ' + (i + 1),
							'전투 중 해당 슬롯 술식 사용',
							gameState.getSlotKeyLabel(i),
							{ type: 'slot', index: i }
						)}
					{/each}
				</div>
			</div>
			<div class="keySettingSection">
				<h3>{t('공통 조작 / 배속')}</h3>
				<div class="keySettingRows">
					{#each CONTROL_ACTIONS as action (action.id)}
						{@render keyRow(action.name, action.desc, gameState.getControlKeyLabel(action.id), {
							type: 'control',
							id: action.id
						})}
					{/each}
				</div>
			</div>
		</div>
		<div class="keySettingsFooter">
			<button class="danger" type="button" onclick={() => gameState.resetKeyBindings()}
				>{t('모든 키 기본값으로')}</button
			>
			<button type="button" onclick={close}>{t('닫기')}</button>
		</div>
	</div>
</div>
