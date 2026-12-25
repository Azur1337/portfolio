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
