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
			// width (not scaleX) so the gradient stays anchored to the viewport:
			// the color bands sit at fixed page positions, not compressed into the fill
			fill.style.width = `${progress * 100}%`;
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
		width: 0;
		/* sundown on the horizon: status orange that swells into a golden core
		   around 65-80%, blended instead of hard-banded, with a soft halo */
		background: linear-gradient(
			90deg,
			#ff7b00 0%,
			var(--color-status) 22%,
			#ff9e24 52%,
			#ffbe4a 65%,
			#ffe08a 73%,
			#ffb431 80%,
			var(--color-status) 92%,
			#ff7b00 100%
		);
		background-size: 100vw 100%;
		background-repeat: no-repeat;
		box-shadow:
			0 0 10px rgba(255, 145, 0, 0.55),
			0 2px 20px rgba(255, 170, 30, 0.4);
		will-change: width;
	}
</style>
