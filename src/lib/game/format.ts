// 표시용 포맷 유틸 — 레거시 formatSpecialDamage(1665행).
export function formatSpecialDamage(obj: { aoeDamage?: number } | null | undefined): string {
	const v = Number(obj && obj.aoeDamage) || 0;
	return v > 0 ? '분산 ' + v : '없음';
}
