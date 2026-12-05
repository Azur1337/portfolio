<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Footer from '$lib/components/Footer.svelte';
	import GlyphField from '$lib/components/canvas/GlyphField.svelte';
	import RollText from '$lib/components/RollText.svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	const isIndex = $derived(page.route.id === '/blog');
	const backHref = $derived(isIndex ? resolve('/') : resolve('/blog'));
	// posts read as a narrower sheet than the index; the shell (back row,
	// dividers) matches so nothing sticks out past the content
	const shellWidth = $derived(
		page.route.id === '/blog/[slug]' ? 'max-w-[880px]' : 'max-w-[1040px]'
	);
</script>

{#if isIndex}
	<!-- index: dark page over the glyph field, ticket cards float on top -->
	<div class="relative isolate min-h-svh bg-[#181818] text-white">
		<div class="pointer-events-none absolute inset-0 -z-1">
			<GlyphField
				interactive={false}
				viewportCell
				cellScale={2}
				maxFps={30}
				dpr={1}
				background="#181818"
				phrase="ENGINEERING LOG NOTES SYSTEMS SECURITY WEB WRITING "
			/>
		</div>

		<div
			class="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-16 py-24 lg:px-24"
		>
			<a
				href={backHref}
				class="group flex items-center gap-8 font-mono text-caption-10 text-white/50 uppercase transition-colors hover:text-white"
			>
				<span
					aria-hidden="true"
					class="inline-block transition-transform duration-200 group-hover:-translate-x-4">←</span
				>
				<span><RollText text="Back" seed={7} /></span></a
			>
			<span class="font-mono text-caption-10 text-white/35" aria-hidden="true"
				>azur@portfolio:~/blog$</span
			>
		</div>

		<div
			class="mx-auto flex min-h-svh w-full max-w-[1320px] flex-col px-16 pt-180 pb-40 lg:w-[76vw] lg:px-0 lg:pb-64"
		>
			<main class="flex-1 py-56 lg:py-80">
				{@render children()}
			</main>
		</div>
	</div>
{:else}
	<!-- post pages: light sheet over a small, quiet glyph field -->
	<div class="relative isolate min-h-svh bg-off-white text-black">
		<div class="pointer-events-none absolute inset-0 -z-1">
			<GlyphField
				dark={false}
				interactive={false}
				flicker={false}
				viewportCell
				maxFps={30}
				dpr={1}
				background="#f1eee7"
				phrase="SYSTEMS SECURITY WEB ENGINEERING NOTES BUILD LOGS "
			/>
		</div>

		<div
			class={`mx-auto flex min-h-svh w-full ${shellWidth} flex-col px-16 pt-140 pb-40 lg:px-40 lg:pt-140 lg:pb-64`}
		>
			<div class="flex items-center justify-between gap-16 border-b border-mid-grey pb-20">
				<a
					href={backHref}
					class="group flex items-center gap-8 font-mono text-caption-10 text-dark-grey uppercase transition-colors hover:text-black"
				>
					<span
						aria-hidden="true"
						class="inline-block transition-transform duration-200 group-hover:-translate-x-4"
						>←</span
					>
					<span><RollText text="Back" seed={7} /></span></a
				>
				<span class="font-mono text-caption-10 text-dark-grey" aria-hidden="true"
					>azur@portfolio:~/blog$</span
				>
			</div>

			<main class="flex-1 py-56 lg:py-80">
				{@render children()}
			</main>
		</div>
	</div>
{/if}

<!-- hub: light paper footer under the dark field; posts keep the dark one -->
<Footer dark={!isIndex} />
