<script lang="ts">
	import { onMount } from 'svelte';
	import { lightbox, closeLightbox } from '$lib/stores/lightbox.svelte';
	import { lenisInstance } from '$lib/stores/lenis';

	let dialog: HTMLDivElement | undefined = $state();

	$effect(() => {
		if (!lightbox.open) return;
		const lenis = lenisInstance.current;
		lenis?.stop();
		return () => lenis?.start();
	});

	onMount(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && lightbox.open) closeLightbox();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#if lightbox.open}
	<div
		class="fixed inset-0 z-[100] flex cursor-zoom-out items-center justify-center bg-black-deep/92 p-24"
		role="dialog"
		aria-modal="true"
		aria-label={lightbox.caption || 'Image preview'}
		tabindex="-1"
		bind:this={dialog}
		onclick={(e) => e.target === dialog && closeLightbox()}
		onkeydown={(e) => e.key === 'Escape' && closeLightbox()}
	>
		<figure class="flex max-h-full max-w-[min(1200px,92vw)] flex-col gap-12">
			<img
				src={lightbox.src}
				alt={lightbox.caption}
				class="max-h-[82vh] w-auto max-w-full rounded-8 border border-mid-grey object-contain"
			/>
			{#if lightbox.caption}
				<figcaption class="text-center font-mono text-caption-10 text-dark-grey">
					{lightbox.caption}
				</figcaption>
			{/if}
		</figure>
		<button
			class="absolute top-20 right-20 font-mono text-body-20 text-dark-grey transition-colors hover:text-white"
			aria-label="Close image preview"
			onclick={closeLightbox}
		>
			✕
		</button>
	</div>
{/if}
