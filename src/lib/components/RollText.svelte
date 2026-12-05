<script lang="ts">
	interface Props {
		/** the text to print */
		text: string;
		/** seed for the deterministic random roll characters */
		seed?: number;
	}

	const ROLL_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	function makeRolls(text: string, seed: number): string[][] {
		return Array.from(text).map((ch, i) => {
			if (ch === ' ') return [];
			let s = seed * 7919 + i * 104729 + ch.charCodeAt(0) * 31;
			return Array.from({ length: 4 }, () => {
				s = (s * 1103515245 + 12345) & 0x7fffffff;
				return ROLL_CHARS[s % ROLL_CHARS.length];
			});
		});
	}

	let { text, seed = 1 }: Props = $props();
	const rolls = $derived(makeRolls(text, seed));
</script>

{#each Array.from(text) as ch, i (i)}
	{#if ch === ' '}
		<span class="ltr-space">&nbsp;</span>
	{:else}
		<span class="ltr" style="--i:{i}">
			<span class="ltr-stack">
				<span class="ltr-row">{ch}</span>
				{#each rolls[i] as r, ri (ri)}
					<span class="ltr-row" aria-hidden="true">{r}</span>
				{/each}
				<span class="ltr-row">{ch}</span>
			</span>
		</span>
	{/if}
{/each}

<style>
	.ltr {
		--lh: 1.2em;
		display: inline-block;
		position: relative;
		overflow: hidden;
		vertical-align: top;
		height: var(--lh);
		line-height: var(--lh);
	}
	.ltr-space {
		display: inline-block;
		width: 0.6em;
	}
	.ltr-stack {
		display: flex;
		flex-direction: column;
		transition: transform 0.45s cubic-bezier(0.65, 0, 0.35, 1);
		transition-delay: calc(var(--i) * 22ms);
		will-change: transform;
	}
	.ltr-row {
		display: block;
		white-space: pre;
		height: var(--lh);
		line-height: var(--lh);
	}
	:global(.group:hover) .ltr-stack,
	:global(.group:focus-visible) .ltr-stack {
		transform: translateY(calc(var(--lh) * -5));
	}

	@media (prefers-reduced-motion: reduce) {
		.ltr-stack {
			transition: none;
		}
	}
</style>
