<script lang="ts">
	import { TOOL_DESCRIPTIONS, TOOL_ORDER } from '$lib/game/constants';
	import { requiredMapForTool } from '$lib/game/spell-stats';
	import type { Tool } from '$lib/game/types';
	import { t } from '$lib/i18n.svelte';
	import { designer } from '$lib/state/designer.svelte';
	import { gameState } from '$lib/state/game.svelte';

	// [아이콘 규칙] 설계판의 .piece 모양과 같은 비율의 SVG (레거시 toolIconSvg, 1741행).
	// viewBox 기준으로 그려서 버튼 크기가 바뀌어도 원/타원 비율이 찌그러지지 않는다.
	function iconSvg(tool: Tool): string {
		const common = 'class="toolIconSvg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"';
		const red = 'var(--red)',
			blue = 'var(--blue)',
			text = 'var(--text)';
		const map: Record<string, string> = {
			red:
				'<svg ' +
				common +
				'><defs><filter id="glowRed"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="32" cy="32" r="8" fill="' +
				red +
				'" filter="url(#glowRed)"/><circle cx="29" cy="29" r="3" fill="#fff" opacity=".35"/></svg>',
			blueGen:
				'<svg ' +
				common +
				'><defs><filter id="glowBlue"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><circle cx="32" cy="32" r="14" fill="none" stroke="' +
				red +
				'" stroke-width="4" stroke-opacity=".72"/><circle cx="32" cy="32" r="8" fill="' +
				blue +
				'" filter="url(#glowBlue)"/><circle cx="29" cy="29" r="3" fill="#fff" opacity=".36"/></svg>',
			wire:
				'<svg ' +
				common +
				'><rect x="15" y="28" width="34" height="8" rx="4" fill="' +
				blue +
				'" opacity=".94"/><rect x="28" y="15" width="8" height="34" rx="4" fill="' +
				blue +
				'" opacity=".94"/><circle cx="32" cy="32" r="4" fill="#d8ecff" opacity=".55"/></svg>',
			circle:
				'<svg ' +
				common +
				'><circle cx="32" cy="32" r="17" fill="none" stroke="' +
				red +
				'" stroke-width="6"/></svg>',
			oval:
				'<svg ' +
				common +
				'><ellipse cx="32" cy="32" rx="23" ry="11" fill="none" stroke="' +
				red +
				'" stroke-width="6"/></svg>',
			kernel:
				'<svg ' +
				common +
				'><rect x="16" y="16" width="32" height="32" rx="13" fill="none" stroke="' +
				red +
				'" stroke-width="6"/></svg>',
			mixed2:
				'<svg ' +
				common +
				'><ellipse cx="32" cy="32" rx="23" ry="11" fill="none" stroke="' +
				blue +
				'" stroke-width="6"/><path d="M22 38 L43 26" stroke="' +
				red +
				'" stroke-width="6" stroke-linecap="round"/></svg>',
			mixedCore:
				'<svg ' +
				common +
				'><circle cx="32" cy="32" r="20" fill="none" stroke="' +
				blue +
				'" stroke-width="4.5"/><ellipse cx="32" cy="32" rx="27" ry="9" fill="none" stroke="' +
				blue +
				'" stroke-width="4" transform="rotate(-28 32 32)"/><circle cx="32" cy="32" r="7" fill="' +
				red +
				'" opacity=".78"/></svg>',
			eraser:
				'<svg ' +
				common +
				'><path d="M19 40 L38 20 Q40 18 43 21 L50 28 Q52 30 50 33 L31 53 Z" fill="#ff7380"/><path d="M31 53 L50 33 L55 38 Q57 40 55 43 L44 54 Z" fill="' +
				text +
				'" opacity=".86"/></svg>'
		};
		return map[tool] || map.red;
	}

	function toolTitle(tool: Tool): string {
		const info = TOOL_DESCRIPTIONS[tool];
		const unlocked = gameState.isToolUnlocked(tool);
		const req = requiredMapForTool(tool);
		return t(unlocked ? info.name : info.name + ' - 맵 ' + req + ' 해금 필요');
	}
</script>

<div class="toolBar">
	{#each TOOL_ORDER as tool (tool)}
		<button
			class="toolBtn"
			class:active={designer.tool === tool}
			class:locked={!gameState.isToolUnlocked(tool)}
			disabled={!gameState.isToolUnlocked(tool)}
			data-tool={tool}
			title={toolTitle(tool)}
			aria-label={t(TOOL_DESCRIPTIONS[tool].name)}
			onclick={() => (designer.tool = tool)}
		>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -- 정적 SVG 문자열 (사용자 입력 아님) -->
			{@html iconSvg(tool)}<span class="srOnly">{t(TOOL_DESCRIPTIONS[tool].name)}</span>
		</button>
	{/each}
</div>
