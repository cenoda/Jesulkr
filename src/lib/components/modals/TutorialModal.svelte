<script lang="ts">
	import { closeTutorial, moveTutorial } from '$lib/actions';
	import { i18n } from '$lib/i18n.svelte';
	import { ui } from '$lib/state/ui.svelte';
	import { getTutorialCopy, tutorialVisualHtml } from '$lib/tutorial';

	const copy = $derived(getTutorialCopy(i18n.language === 'en'));
	const step = $derived(copy.steps[ui.tutorialStep] || copy.steps[0]);
</script>

<div class="tutorialModal" role="dialog" aria-modal="true" aria-labelledby="tutorialModalTitle">
	<div class="tutorialBox">
		<div class="tutorialHead">
			<div class="tutorialTitleBlock">
				<h2 id="tutorialModalTitle">{copy.title}</h2>
				<p>{copy.sub}</p>
			</div>
			<div class="tutorialCounter">{ui.tutorialStep + 1} / {copy.steps.length}</div>
		</div>
		<div class="tutorialBody">
			<div class="tutorialVisual">
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- 앱이 생성한 정적 시각 자료 (사용자 입력 없음) -->
				{@html tutorialVisualHtml(step.visual, i18n.language === 'en')}
			</div>
			<div class="tutorialText">
				<h3>{step.title}</h3>
				<div>
					<p>{step.body}</p>
					{#if step.bullets.length}
						<ul>
							{#each step.bullets as bullet (bullet)}
								<li>{bullet}</li>
							{/each}
						</ul>
					{/if}
					{#if step.formula}
						<div class="tutorialFormula">{step.formula}</div>
					{/if}
				</div>
			</div>
		</div>
		<div class="tutorialFoot">
			<div class="left">
				<div class="tutorialProgress" aria-hidden="true">
					{#each copy.steps as _, i (i)}
						<span class="tutorialDot" class:active={i === ui.tutorialStep}></span>
					{/each}
				</div>
			</div>
			<div class="right">
				<button type="button" disabled={ui.tutorialStep === 0} onclick={() => moveTutorial(-1)}
					>{copy.prev}</button
				>
				<button class="good" type="button" onclick={() => moveTutorial(1)}>
					{ui.tutorialStep === copy.steps.length - 1 ? copy.done : copy.next}
				</button>
				<button type="button" onclick={closeTutorial}>{copy.close}</button>
			</div>
		</div>
	</div>
</div>
