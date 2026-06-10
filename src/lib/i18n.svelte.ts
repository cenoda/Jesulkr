// 언어 상태 + 한→영 번역 — Jesulkr_v1.5.html 875–951행 이식.
// 레거시는 MutationObserver로 DOM을 통째로 재번역했지만, Svelte에서는 템플릿이
// t()를 직접 호출하고 language가 $state라서 언어 변경 시 자동으로 다시 렌더된다.
import type { Language } from './game/types';
import { EN_REPLACEMENTS } from './i18n-table';
import { loadLanguage, saveLanguage } from './storage';

class I18nState {
	language = $state<Language | null>(null);

	init(): void {
		this.language = loadLanguage();
		this.applyDocumentLang();
	}

	setLanguage(lang: Language): void {
		this.language = lang === 'en' ? 'en' : 'ko';
		saveLanguage(this.language);
		this.applyDocumentLang();
	}

	private applyDocumentLang(): void {
		// html[lang] 셀렉터(잠금 배지 번역)가 이 값에 의존한다.
		if (typeof document !== 'undefined') {
			document.documentElement.lang = this.language === 'en' ? 'en' : 'ko';
		}
	}

	// 레거시 translateForLang(): 치환 테이블(긴 문자열 우선) + 정규식 후처리.
	t(text: string | number): string {
		if (this.language !== 'en') return String(text);
		let out = String(text);
		for (const [ko, en] of EN_REPLACEMENTS) {
			out = out.split(ko).join(en);
		}
		out = out
			.replace(/맵\s*(\d+)/g, 'Map $1')
			.replace(/슬롯\s*(\d+)/g, 'Slot $1')
			.replace(/(\d+)\s*슬롯/g, 'Slot $1')
			.replace(/(\d+)번\s*슬롯/g, 'Slot $1')
			.replace(/(\d+)번/g, '$1')
			.replace(/(\d+)배속/g, '$1x')
			.replace(/(\d+)\s*분\s*(\d+)\s*초/g, '$1m $2s')
			.replace(/([\d,]+)점/g, '$1 pts')
			.replace(/([\d,]+)틱/g, '$1 ticks')
			.replace(/(\d+(?:\.\d+)?)초/g, '$1s')
			.replace(/\/초/g, '/s')
			.replace(/초당/g, 'per sec')
			.replace(/([\d,]+)개/g, '$1')
			.replace(/\s+([.,])/g, '$1')
			.replace(/\s{2,}/g, ' ');
		return out;
	}

	formatTime(sec: number): string {
		sec = Math.floor(Number(sec) || 0);
		const m = Math.floor(sec / 60),
			ss = sec % 60;
		if (this.language === 'en') return m > 0 ? m + 'm ' + ss + 's' : ss + 's';
		return m > 0 ? m + '분 ' + ss + '초' : ss + '초';
	}
}

export const i18n = new I18nState();

export function t(text: string | number): string {
	return i18n.t(text);
}
