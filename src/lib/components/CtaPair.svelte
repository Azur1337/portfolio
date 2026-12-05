<script lang="ts">
	import RollText from '$lib/components/RollText.svelte';

	interface Props {
		/** Text of the left segment, e.g. "Read". */
		first: string;
		/** Text of the right segment, e.g. "Article". */
		second: string;
		/** Pulsing status dot in the top-right corner of the right segment. */
		dot?: boolean;
		/** Light segments (off-white on black text) for use on dark grounds. */
		light?: boolean;
	}

	let { first, second, dot = false, light = false }: Props = $props();

	const segment = $derived(
		light
			? 'inline-flex h-48 items-center rounded-lg bg-off-white px-20 text-black transition-colors group-hover:bg-white lg:px-24'
			: 'inline-flex h-48 items-center rounded-lg bg-black px-20 text-white transition-colors group-hover:bg-black-deep lg:px-24'
	);
	const connector = $derived(
		light
			? '-mx-px flex w-6 flex-col text-off-white transition-colors group-hover:text-white'
			: '-mx-px flex w-6 flex-col text-black transition-colors group-hover:text-black-deep'
	);
</script>

<span
	aria-hidden="true"
	class="group relative inline-flex w-fit items-center font-mono text-body-10 whitespace-nowrap uppercase"
>
	<span class={segment}>
		<RollText text={first} seed={1} />
	</span>
	<span class={connector} style="height: 26px">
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
	<span class={segment}>
		<RollText text={second} seed={2} />
	</span>
	{#if dot}
		<span class="absolute top-8 right-8 flex size-6">
			<span
				class="absolute inline-flex size-6 animate-status-ping rounded-full bg-status motion-reduce:hidden"
			></span>
			<span class="relative inline-flex size-6 rounded-full bg-status"></span>
		</span>
	{/if}
</span>
