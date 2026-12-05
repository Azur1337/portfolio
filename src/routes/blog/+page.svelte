<script lang="ts">
	import { resolve } from '$app/paths';
	import CtaPair from '$lib/components/CtaPair.svelte';
	import Reveal from '$lib/components/Reveal.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// "27 OCT 2026" from the ISO date in frontmatter
	function formatEntryDate(iso: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return iso;
		return date
			.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
			.toUpperCase();
	}

	function entryNumber(index: number): string {
		return String(index + 1).padStart(3, '0');
	}
</script>

<svelte:head>
	<title>Blog · Azur</title>
	<meta name="description" content="Engineering log and technical notes by Azur." />
</svelte:head>

<header class="mb-64 flex flex-col gap-24 lg:flex-row lg:items-start lg:justify-between lg:gap-64">
	<Reveal>
		<h1 class="font-sans text-headline-10 font-medium">Engineering Log</h1>
	</Reveal>
	<Reveal>
		<p class="max-w-[44ch] text-body-10 text-white/85">
			Notes on systems, security and web engineering: build logs, teardowns, and things worth
			writing down.
		</p>
	</Reveal>
</header>

{#if data.posts.length === 0}
	<div class="font-mono text-caption-20 text-white/50">
		<p><span class="text-accent">$</span> ls ./posts</p>
		<p class="mt-12">no posts yet, check back soon.</p>
	</div>
{:else}
	<ul class="flex flex-col gap-40 lg:gap-48">
		{#each data.posts as post, i (post.meta.slug)}
			<li>
				<a
					href={resolve(`/blog/${post.meta.slug}`)}
					class="group relative block rounded-8 bg-off-white text-black transition-transform duration-200 hover:-translate-y-2"
				>
					<!-- punched notches on the perforation, index page dark bg shows through -->
					<span
						aria-hidden="true"
						class="absolute -top-16 left-[57%] hidden size-32 -translate-x-1/2 rounded-full bg-[#181818] lg:block"
					></span>
					<span
						aria-hidden="true"
						class="absolute -bottom-16 left-[57%] hidden size-32 -translate-x-1/2 rounded-full bg-[#181818] lg:block"
					></span>

					<div class="grid min-h-[280px] lg:min-h-[320px] lg:grid-cols-[57%_43%]">
						<div
							class="flex flex-col p-28 lg:border-r lg:border-dashed lg:border-dark-grey/40 lg:p-40"
						>
							<div
								class="flex items-baseline justify-between gap-16 font-mono text-caption-20 text-dark-grey uppercase"
							>
								<span class="tabular-nums">Entry {entryNumber(i)}</span>
								<span class="text-right tabular-nums"
									>{formatEntryDate(post.meta.date)} · {post.meta.readingTime} min read</span
								>
							</div>
							<h2
								class="mt-auto max-w-[30ch] pt-32 font-sans text-[clamp(1.5rem,1.1rem+1.6vw,2.125rem)] leading-[1.1] font-medium tracking-[-0.015em]"
							>
								{post.meta.title}
							</h2>
						</div>

						<div
							class="flex flex-col border-t border-dashed border-dark-grey/40 p-28 lg:border-t-0 lg:p-40 lg:pl-36"
						>
							{#if post.meta.description}
								<p class="mt-auto text-body-10 leading-[1.5] text-dark-grey">
									{post.meta.description}
								</p>
							{/if}
							<div class="pt-24">
								<CtaPair first="Read" second="Article" dot />
							</div>
						</div>
					</div>
				</a>
			</li>
		{/each}
	</ul>
{/if}
