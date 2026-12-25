<script lang="ts">
	import { onDestroy } from 'svelte';
	import RollText from '$lib/components/RollText.svelte';

	interface Props {
		first?: string;
		second?: string;
	}

	let { first = 'VIEW', second = 'MY CV' }: Props = $props();

	const label = $derived(`${first} ${second}`);

	let pressed = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function press() {
		pressed = true;
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			pressed = false;
		}, 280);
	}

	onDestroy(() => {
		if (timer) clearTimeout(timer);
	});
</script>

<button
	type="button"
	class="board-cta group relative inline-flex h-[30.8px] w-[209.2px] items-center font-mono text-body-10 whitespace-nowrap uppercase{pressed
		? ' is-pressed'
		: ''}"
	aria-label={label}
	onclick={press}
>
	<span
		class="board-cta__seg inline-flex h-full flex-1 items-center justify-center rounded-lg px-2"
	>
		<RollText text={first} seed={1} />
	</span>
	<span class="board-cta__joint -mx-px flex w-6 flex-col" style="height: 18px">
		<span
			class="h-4 w-full shrink-0 bg-current"
			style="clip-path: path('M0 0H1C1 1.1046 1.8954 2 3 2C4.1046 2 5 1.1046 5 0H6V4H0Z')"
		></span>
		<span class="-my-px w-full grow bg-current"></span>
		<span
			class="h-4 w-full shrink-0 bg-current"
			style="clip-path: path('M0 0H6V4H5C5 2.8954 4.1046 2 3 2C1.8954 2 1 2.8954 1 4H0Z')"
		></span>
	</span>
	<span
		class="board-cta__seg inline-flex h-full flex-1 items-center justify-center rounded-lg px-2"
	>
		<RollText text={second} seed={2} />
	</span>
</button>

<style>
	.board-cta {
		cursor: pointer;
		transition:
			translate 180ms ease,
			filter 180ms ease;
	}
	.board-cta__seg,
	.board-cta__joint {
		transition:
			background-color 250ms ease,
			color 250ms ease;
	}
	.board-cta__seg {
		background: var(--bn-accent, #ae8963);
		color: var(--bn-on-acc, #f1eee7);
	}
	.board-cta__joint {
		color: var(--bn-accent, #ae8963);
	}
	.board-cta:hover .board-cta__seg {
		background: color-mix(in srgb, var(--bn-accent, #ae8963) 84%, black);
	}
	.board-cta:hover .board-cta__joint {
		color: color-mix(in srgb, var(--bn-accent, #ae8963) 84%, black);
	}
	.board-cta:hover {
		translate: 0 -2px;
		filter: drop-shadow(0 8px 12px rgb(0 0 0 / 0.28));
	}
	.board-cta:active {
		translate: 0 0;
		filter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.22));
	}
	.board-cta.is-pressed {
		animation: cta-press 260ms ease;
	}
	.board-cta:focus-visible {
		outline: 2px solid var(--bn-accent, #ae8963);
		outline-offset: 3px;
	}
	:global(.replica-root) .board-cta {
		font-family: 'GeistMono', ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 13px;
		line-height: 1;
		letter-spacing: 0.04em;
	}
	@keyframes cta-press {
		35% {
			scale: 0.95;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.board-cta,
		.board-cta:hover {
			translate: 0 0;
			filter: none;
			transition: none;
		}
		.board-cta.is-pressed {
			animation: none;
		}
	}
</style>
