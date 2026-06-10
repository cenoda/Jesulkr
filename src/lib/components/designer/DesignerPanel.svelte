<script lang="ts">
	import { clearAllWithConfirm, loadSpellFromSlot, saveSpellToSlot } from '$lib/actions';
	import { MAX_FRAME, TOOL_DESCRIPTIONS, TOOL_ORDER } from '$lib/game/constants';
	import { requiredMapForTool } from '$lib/game/spell-stats';
	import { t } from '$lib/i18n.svelte';
	import { designer } from '$lib/state/designer.svelte';
	import { gameState } from '$lib/state/game.svelte';
	import { ui } from '$lib/state/ui.svelte';
	import DeckManager from './DeckManager.svelte';
	import DesignBoard from './DesignBoard.svelte';
	import SpellStats from './SpellStats.svelte';
	import ToolBar from './ToolBar.svelte';

	// 현재 도구가 잠겨 있으면 첫 해금 도구로 되돌린다 (레거시 ensureUnlockedTool).
	$effect(() => {
		if (!gameState.isToolUnlocked(designer.tool)) {
			designer.tool = TOOL_ORDER.find((tool) => gameState.isToolUnlocked(tool)) || 'red';
		}
	});

	const toolInfo = $derived(TOOL_DESCRIPTIONS[designer.tool] || TOOL_DESCRIPTIONS.red);
	const toolUnlocked = $derived(gameState.isToolUnlocked(designer.tool));
	const toolReq = $derived(requiredMapForTool(designer.tool));
	const canSave = $derived(
		designer.stats.valid && gameState.getLockedToolNames(designer.components).length === 0
	);

	function onFrameWidthChange(e: Event) {
		const removed = designer.setFrameWidth(Number((e.currentTarget as HTMLSelectElement).value));
		if (removed) ui.toast('프레임 밖 부품을 제거했습니다.');
	}

	function onFrameHeightChange(e: Event) {
		const removed = designer.setFrameHeight(Number((e.currentTarget as HTMLSelectElement).value));
		if (removed) ui.toast('프레임 밖 부품을 제거했습니다.');
	}

	// 레거시는 버튼/휠 어느 경로로도 회전 토스트를 띄우지 않았다
	// (rotateTool의 silent 인자에 MouseEvent가 들어가 항상 truthy — 2001행 참고).
	function onRotateClick() {
		designer.rotate();
	}
</script>

<section class="panel designerPanel">
	<div class="panelTitle">
		<span>{t('술식 설계')}</span><em>{t('도선은 맵 2에서 해금되고 연결된 마나를 전달함')}</em>
		<div class="row" style="margin:0">
			<button class="designerCloseBtn" onclick={() => gameState.closeDesigner()}
				>{t('전투 화면으로')}</button
			>
		</div>
	</div>
	<div class="designerLayout">
		<div>
			<div class="row">
				<label>
					{t('프레임 가로')}
					<select id="frameW" value={designer.width} onchange={onFrameWidthChange}>
						{#each Array.from({ length: MAX_FRAME }) as _, i (i)}
							<option value={i + 1}>{i + 1}</option>
						{/each}
					</select>
				</label>
				<label>
					{t('세로')}
					<select id="frameH" value={designer.height} onchange={onFrameHeightChange}>
						{#each Array.from({ length: MAX_FRAME }) as _, i (i)}
							<option value={i + 1}>{i + 1}</option>
						{/each}
					</select>
				</label>
				<button id="rotateBtn" onclick={onRotateClick}
					>{t(designer.rotation === 0 ? '회전: 가로' : '회전: 세로')}</button
				>
			</div>
			<ToolBar />
			<div class="toolInfo">
				<b>{t(toolInfo.name)}</b><br />
				{t(toolInfo.text)}<br />
				<span class="formula">{t(toolInfo.formula)}</span>
				{#if !toolUnlocked}
					<br /><span class="formula">{t('맵 ' + toolReq + ' 해금 필요')}</span>
				{/if}
			</div>
			<DesignBoard />
			<div class="help">
				{t(
					'빨간 점은 기본 마나입니다. 파란 마나 생성기는 빨간 마나와 연결되어야 작동하고 추가 마나 2를 씁니다.'
				)}<br />
				{t(
					'도선은 맵 2에서 해금됩니다. 멀리 있는 마나를 회로에 연결하고, 연결된 마나는 인접 마나처럼 계산됩니다.'
				)}<br />
				{t(
					'2칸 혼합 회로는 빨강+파랑 한 쌍당 일반 데미지 8, 9칸 혼합 핵은 빨강 1개+파랑 2개+작동 중인 1칸 회로 1개 묶음마다 일반 데미지 60과 특수 데미지 분산 3을 줍니다. 분산은 기지에 가까운 적 최대 3개에게 각각 피해를 주는 방식입니다.'
				)}<br />
				{t(
					'배치 팁: 마우스를 누른 채 움직이면 선택한 부품을 연속 배치합니다. 우클릭하면 해당 칸 부품을 즉시 삭제하고, 지우개는 드래그 삭제가 됩니다. 설계판 위에서 마우스 휠을 굴리면 가로/세로가 바뀝니다. 단축키는 키 설정 메뉴에서 바꿀 수 있습니다.'
				)}
			</div>
		</div>
		<div class="sideControls">
			<label
				>{t('술식 이름')}
				<input
					maxlength="18"
					placeholder={t('이름 없는 술식')}
					bind:value={designer.spellName}
				/></label
			>
			<SpellStats />
			<label>
				{t('저장할 슬롯')}
				<select bind:value={designer.saveSlotIndex}>
					{#each Array.from({ length: 5 }) as _, i (i)}
						<option value={i}>{t(i + 1 + '번 슬롯')}</option>
					{/each}
				</select>
			</label>
			<button class="good" disabled={!canSave} onclick={saveSpellToSlot}>{t('슬롯에 저장')}</button>
			<DeckManager />
			<div>
				<div class="small" style="margin-bottom:6px">{t('기존 슬롯 불러오기')}</div>
				<div class="loadButtons">
					{#each Array.from({ length: 5 }) as _, i (i)}
						<button disabled={!gameState.slots[i]} onclick={() => loadSpellFromSlot(i)}
							>{t(i + 1 + '번')}</button
						>
					{/each}
				</div>
			</div>
			<button onclick={() => designer.clear()}>{t('설계 초기화')}</button>
			<button class="danger" onclick={clearAllWithConfirm}>{t('저장 데이터 전체 삭제')}</button>
			<button
				class="good"
				disabled={!gameState.hasSavedSpell()}
				onclick={() => gameState.openMapSelect()}
			>
				{t('전투 시작')}
			</button>
		</div>
	</div>
</section>
