// 화면(슬롯/설계기/튜토리얼)을 가로지르는 공용 동작 — 레거시 함수들 이식.
import { i18n, t } from './i18n.svelte';
import { designer } from './state/designer.svelte';
import { gameState } from './state/game.svelte';
import { ui } from './state/ui.svelte';
import { isTutorialSeen, markTutorialSeen } from './storage';
import { TUTORIAL_STEP_COUNT } from './tutorial';

export function loadSpellFromSlot(index: number): void {
	const spell = gameState.slots[index];
	if (!spell) {
		ui.toast('이 슬롯에는 술식이 없습니다.', 'bad');
		return;
	}
	designer.loadSpell(spell, index);
	if (gameState.state !== 'design') gameState.returnStateAfterDesign = gameState.state;
	gameState.setState('design');
	ui.toast(index + 1 + '번 슬롯을 불러왔습니다.', 'good');
}

export function saveSpellToSlot(): void {
	const stats = designer.stats;
	if (!stats.valid) {
		ui.toast('유효한 술식이 아닙니다.', 'bad');
		return;
	}
	const lockedNames = gameState.getLockedToolNames(designer.components);
	if (lockedNames.length) {
		ui.toast('아직 해금되지 않은 부품이 있습니다: ' + lockedNames.join(', '), 'bad');
		return;
	}
	const spell = designer.buildSpell();
	gameState.setSlot(designer.saveSlotIndex, spell);
	ui.toast(designer.saveSlotIndex + 1 + '번 슬롯에 저장했습니다.', 'good');
}

// 레거시는 confirm()이 번역을 거치지 않았다 — 번역 테이블에 있는 문구를 t()로 통과시켜
// 영어 모드에서도 번역되게 했다.
export function clearAllWithConfirm(): void {
	if (!confirm(t('저장된 술식, 덱, 맵 해금 진행도를 모두 삭제할까요?'))) return;
	gameState.clearAll();
}

export function openTutorial(index: number, auto: boolean): void {
	ui.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEP_COUNT - 1, Number(index) || 0));
	ui.tutorialOpen = true;
	if (auto) markTutorialSeen();
}

export function closeTutorial(): void {
	ui.tutorialOpen = false;
	markTutorialSeen();
}

export function moveTutorial(delta: number): void {
	const next = ui.tutorialStep + delta;
	if (next >= TUTORIAL_STEP_COUNT) {
		closeTutorial();
		return;
	}
	ui.tutorialStep = Math.max(0, Math.min(TUTORIAL_STEP_COUNT - 1, next));
}

// 첫 방문(언어 선택 완료 + 저장 술식 없음 + 본 적 없음)에만 자동 표시 (레거시 1187행).
export function maybeAutoShowTutorial(): void {
	if (!i18n.language) return;
	if (isTutorialSeen()) return;
	if (gameState.hasSavedSpell()) return;
	setTimeout(() => openTutorial(0, true), 500);
}
