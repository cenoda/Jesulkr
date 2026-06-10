// 기록/별/해금 순수 로직 — Jesulkr_v1.5.html 2136–2305행에서 DOM 의존을 제거하고 이식.
import { STAR_THRESHOLDS } from './constants';
import type { MapRecord, Records, RunMode, Unlocks } from './types';

export function emptyRecord(): MapRecord {
	return { score: 0, time: 0 };
}

export function defaultRecords(): Records {
	return {
		assist: { '1': emptyRecord(), '2': emptyRecord(), '3': emptyRecord() },
		pure: { '1': emptyRecord(), '2': emptyRecord(), '3': emptyRecord() }
	};
}

// v3 형태({assist,pure}) 또는 v1/v2 평면 형태({1:{score,time}})를 v3로 정규화한다.
export function normalizeRecordShape(saved: unknown): Records {
	const records = defaultRecords();
	if (!saved || typeof saved !== 'object') return records;
	const s = saved as Record<string, Record<string, Partial<MapRecord>>>;
	if (s.assist || s.pure) {
		for (const mode of ['assist', 'pure'] as const) {
			for (const id of ['1', '2', '3']) {
				if (s[mode] && s[mode][id]) {
					records[mode][id] = {
						score: Math.max(0, Number(s[mode][id].score) || 0),
						time: Math.max(0, Number(s[mode][id].time) || 0)
					};
				}
			}
		}
		return records;
	}
	// v1/v2 형태는 자동(assist) 모드 기록으로 이관한다.
	for (const id of ['1', '2', '3']) {
		if (s[id]) {
			records.assist[id] = {
				score: Math.max(0, Number(s[id].score) || 0),
				time: Math.max(0, Number(s[id].time) || 0)
			};
		}
	}
	return records;
}

export function getMapRecord(
	records: Records,
	id: number | string,
	mode: RunMode | string
): MapRecord {
	const m = mode === 'pure' ? 'pure' : 'assist';
	return (records && records[m] && records[m][String(id)]) || { score: 0, time: 0 };
}

export function setMapRecord(
	records: Records,
	id: number | string,
	mode: RunMode | string,
	record: MapRecord
): void {
	const m = mode === 'pure' ? 'pure' : 'assist';
	if (!records[m]) records[m] = { '1': emptyRecord(), '2': emptyRecord(), '3': emptyRecord() };
	records[m][String(id)] = {
		score: Math.max(0, Number(record.score) || 0),
		time: Math.max(0, Number(record.time) || 0)
	};
}

// 별/해금 판정은 두 모드 기록 중 높은 점수를 쓴다.
export function getMapProgressScore(records: Records, id: number | string): number {
	return Math.max(
		getMapRecord(records, id, 'assist').score || 0,
		getMapRecord(records, id, 'pure').score || 0
	);
}

export function getMapProgressTime(records: Records, id: number | string): number {
	const a = getMapRecord(records, id, 'assist');
	const p = getMapRecord(records, id, 'pure');
	if ((p.score || 0) > (a.score || 0)) return p.time || 0;
	if ((a.score || 0) > (p.score || 0)) return a.time || 0;
	return Math.max(a.time || 0, p.time || 0);
}

export function getMapStars(records: Records, id: number, scoreOverride?: number | null): number {
	const thresholds = STAR_THRESHOLDS[id] || [];
	const score =
		scoreOverride == null ? getMapProgressScore(records, id) : Number(scoreOverride) || 0;
	return thresholds.reduce((n, need) => n + (score >= need ? 1 : 0), 0);
}

// 진행 중 전투 점수는 실제 전투를 시작한 맵(activeRunMapId)에만 임시 반영한다.
// currentMap은 맵 선택창에서 먼저 바뀔 수 있으므로 여기로 fallback하면 안 된다 (레거시 계약).
export function getTotalStars(
	records: Records,
	liveRun?: { mapId: number; score: number } | null
): number {
	let total = 0;
	for (const id of [1, 2, 3]) {
		let score = getMapProgressScore(records, id);
		if (liveRun && liveRun.mapId === id) score = Math.max(score, liveRun.score || 0);
		total += getMapStars(records, id, score);
	}
	return total;
}

export function defaultUnlocks(): Unlocks {
	return { '1': true, '2': false, '3': false };
}

export function isMapUnlocked(records: Records, unlocks: Unlocks, id: number | string): boolean {
	const n = Number(id);
	if (n === 1) return true;
	if (unlocks && unlocks[String(n)]) return true; // 비밀번호 1111 테스트 해금
	if (n === 2) return getMapStars(records, 1) >= 1;
	if (n === 3) return getMapStars(records, 2) >= 1;
	return false;
}

export function getUnlockText(id: number): string {
	if (id === 1) return '기본 해금';
	if (id === 2) return '맵 1에서 별 1개 이상';
	if (id === 3) return '맵 2에서 별 1개 이상';
	return '잠김';
}
