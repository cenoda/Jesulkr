// 모달/토스트/모바일 레이아웃 등 게임 규칙과 무관한 UI 상태.
import type { BindingTarget } from '../game/types';

export type ToastType = '' | 'good' | 'bad';

class UiState {
	// 토스트는 한국어 원문을 저장하고 템플릿에서 t()로 번역한다 (레거시 1352행과 동일한 시점).
	toastText = $state('');
	toastType = $state<ToastType>('');
	toastVisible = $state(false);
	private toastTimer: ReturnType<typeof setTimeout> | undefined;

	mainMenuOpen = $state(false);
	mapModalOpen = $state(false);
	keySettingsOpen = $state(false);
	tutorialOpen = $state(false);
	tutorialStep = $state(0);
	mobileLayout = $state(false);

	// 키 설정 모달에서 새 키 입력을 기다리는 대상 (레거시 game.keyCaptureTarget).
	keyCaptureTarget = $state<BindingTarget | null>(null);

	toast(text: string, type: ToastType = ''): void {
		this.toastText = text;
		this.toastType = type;
		this.toastVisible = true;
		clearTimeout(this.toastTimer);
		this.toastTimer = setTimeout(() => {
			this.toastVisible = false;
		}, 1400);
	}

	// coarse pointer 또는 너비 ≤ 820px → 모바일 레이아웃 (레거시 1043행).
	updateMobileLayout(): void {
		if (typeof window === 'undefined') return;
		this.mobileLayout =
			window.matchMedia('(pointer: coarse)').matches ||
			window.matchMedia('(max-width: 820px)').matches;
	}
}

export const ui = new UiState();
