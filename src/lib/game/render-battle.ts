// 전투 캔버스 렌더링 — Jesulkr_v1.5.html renderBattle()(1630–1662행) 이식.
// 게임 규칙과 무관한 순수 그리기 코드. 매 프레임 BattleCanvas의 rAF 루프가 호출한다.
import type { GameState } from '../state/game.svelte';
import { CANVAS_H, CANVAS_W, LANES } from './constants';

export function renderBattle(
	ctx: CanvasRenderingContext2D,
	game: GameState,
	t: (text: string | number) => string
): void {
	const w = CANVAS_W,
		h = CANVAS_H,
		laneW = w / LANES;
	ctx.clearRect(0, 0, w, h);
	ctx.save();
	ctx.fillStyle = '#07101e';
	ctx.fillRect(0, 0, w, h);
	for (let i = 0; i <= LANES; i++) {
		const x = i * laneW;
		ctx.strokeStyle = 'rgba(81,168,255,.22)';
		ctx.lineWidth = 2;
		ctx.setLineDash([8, 10]);
		ctx.beginPath();
		ctx.moveTo(x, 0);
		ctx.lineTo(x, h);
		ctx.stroke();
	}
	ctx.setLineDash([]);
	ctx.fillStyle = 'rgba(255,70,92,.12)';
	ctx.fillRect(0, h - 38, w, 38);
	ctx.strokeStyle = 'rgba(255,70,92,.65)';
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(0, h - 38);
	ctx.lineTo(w, h - 38);
	ctx.stroke();
	for (const cast of game.casts) {
		const target = game.monsters.find((m) => m.id === cast.targetId) || game.getAutoTarget();
		const progress = 1 - cast.remainingTicks / Math.max(1, cast.totalTicks);
		const sx = w / 2,
			sy = h - 22,
			tx = target ? target.x : sx,
			ty = target ? target.y : h * 0.35,
			mx = sx + (tx - sx) * progress,
			my = sy + (ty - sy) * progress;
		ctx.strokeStyle = 'rgba(81,168,255,.75)';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(sx, sy);
		ctx.lineTo(mx, my);
		ctx.stroke();
		ctx.strokeStyle = 'rgba(255,70,92,.9)';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(mx, my, 10 + 10 * progress, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = 'rgba(234,244,255,.9)';
		ctx.font = '700 12px system-ui';
		ctx.fillText(t(cast.spell.name), mx + 14, my - 10);
	}
	for (const m of game.monsters) {
		const selected = m.id === game.selectedTargetId,
			r = m.boss ? 38 : selected ? 27 : 23;
		ctx.fillStyle = selected
			? 'rgba(255,215,109,.22)'
			: m.boss
				? 'rgba(255,70,92,.16)'
				: 'rgba(81,168,255,.12)';
		ctx.beginPath();
		ctx.arc(m.x, m.y, r + 5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = 'rgba(13,26,45,.96)';
		ctx.strokeStyle = selected ? '#ffd76d' : m.boss ? '#ff465c' : '#51a8ff';
		ctx.lineWidth = selected ? 4 : 2;
		ctx.beginPath();
		ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#eaf4ff';
		ctx.font = '900 18px system-ui';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText(String(Math.max(0, m.hp)), m.x, m.y);
		ctx.fillStyle = 'rgba(255,70,92,.75)';
		const hpW = (m.boss ? 74 : 42) * Math.max(0, m.hp / m.maxHp);
		ctx.fillRect(m.x - (m.boss ? 37 : 21), m.y + r + 8, hpW, 5);
	}
	for (const e of game.effects) {
		const p = e.t / e.life;
		ctx.globalAlpha = Math.max(0, 1 - p);
		if (e.type === 'hit') {
			ctx.strokeStyle = '#ff465c';
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.arc(e.x, e.y, 18 + 28 * p, 0, Math.PI * 2);
			ctx.stroke();
			ctx.fillStyle = '#ffb7bf';
			ctx.font = '900 20px system-ui';
			ctx.textAlign = 'center';
			ctx.fillText(t(e.text), e.x, e.y - 34 - 10 * p);
		} else if (e.type === 'kill') {
			ctx.strokeStyle = '#70ffc0';
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.arc(e.x, e.y, 20 + 40 * p, 0, Math.PI * 2);
			ctx.stroke();
			ctx.fillStyle = '#d8ffef';
			ctx.font = '800 16px system-ui';
			ctx.textAlign = 'center';
			ctx.fillText(t(e.text), e.x, e.y - 24 - 14 * p);
		} else if (e.type === 'aoe') {
			ctx.strokeStyle = 'rgba(125,172,255,.9)';
			ctx.lineWidth = 4;
			ctx.beginPath();
			ctx.arc(e.x, e.y, 80 + 260 * p, 0, Math.PI * 2);
			ctx.stroke();
			ctx.fillStyle = '#cfe1ff';
			ctx.font = '900 24px system-ui';
			ctx.textAlign = 'center';
			ctx.fillText(t(e.text), e.x, e.y - 10 - 20 * p);
		} else {
			ctx.fillStyle = '#ff99a5';
			ctx.font = '800 16px system-ui';
			ctx.textAlign = 'center';
			ctx.fillText(t(e.text), e.x, e.y - 10 - 18 * p);
		}
		ctx.globalAlpha = 1;
	}
	if (game.state !== 'battle') {
		ctx.fillStyle = 'rgba(3,8,16,.58)';
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = '#eaf4ff';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = '900 34px system-ui';
		ctx.fillText(t(game.stateLabel()), w / 2, h / 2 - 12);
		ctx.font = '500 15px system-ui';
		ctx.fillStyle = 'rgba(234,244,255,.75)';
		const msg =
			game.state === 'ready'
				? '맵 선택으로 전투를 시작하거나 설계 열기로 술식을 수정하세요.'
				: game.state === 'design'
					? '술식을 설계하고 슬롯에 저장하세요.'
					: game.state === 'paused'
						? game.getControlKeyLabel('pause') + '로 전투를 재개합니다.'
						: '전투 재시작 버튼으로 다시 시작합니다.';
		ctx.fillText(t(msg), w / 2, h / 2 + 28);
	}
	ctx.restore();
}
