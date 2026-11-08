<script lang="ts">
	import { onMount } from 'svelte';

	let fill: HTMLDivElement | undefined = $state();

	onMount(() => {
		let frame = 0;

		const update = () => {
			frame = 0;
			if (!fill) return;
			const doc = document.documentElement;
			const max = doc.scrollHeight - window.innerHeight;
			const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
			fill.style.transform = `scaleX(${progress})`;
		};

		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);

		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (frame) cancelAnimationFrame(frame);
		};
	});
</script>

<div class="reading-progress" aria-hidden="true">
	<div bind:this={fill} class="reading-progress__fill"></div>
</div>

<style>
	.reading-progress {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		height: 3px;
		z-index: 60;
		pointer-events: none;
	}

	.reading-progress__fill {
		height: 100%;
		background: var(--color-accent);
		transform-origin: left;
		transform: scaleX(0);
		will-change: transform;
	}
</style>
