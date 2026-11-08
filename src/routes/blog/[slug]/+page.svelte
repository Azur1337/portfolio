<script lang="ts">
	import { resolve } from '$app/paths';
	import Lightbox from '$lib/components/Lightbox.svelte';
	import PostToc from '$lib/components/PostToc.svelte';
	import ReadingProgress from '$lib/components/ReadingProgress.svelte';
	import { profile } from '$lib/data/profile';
	import { copyCodeAction } from '$lib/utils/copy-code';
	import { postImages } from '$lib/utils/post-images';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const Component = $derived(data.post.component);

	const published = $derived(
		new Date(data.post.meta.date).toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	);
</script>

<ReadingProgress />
<Lightbox />

<article>
	<div class="post-frame">
		<aside class="post-toc" aria-label="Table of contents">
			<PostToc />
		</aside>
		<div class="post-col">
			<header class="mb-56 border-b border-mid-grey pb-40">
				<h1 class="post-title font-mono font-medium">{data.post.meta.title}</h1>
				<dl class="mt-24 grid grid-cols-2 gap-x-24 gap-y-20 sm:grid-cols-3">
					<div>
						<dt class="font-mono text-caption-10 text-dark-grey uppercase">published</dt>
						<dd class="post-meta-value mt-6 font-mono tabular-nums">{published}</dd>
					</div>
					<div>
						<dt class="font-mono text-caption-10 text-dark-grey uppercase">reading time</dt>
						<dd class="post-meta-value mt-6 font-mono tabular-nums">
							{data.post.meta.readingTime} min
						</dd>
					</div>
					<div class="col-span-2 sm:col-span-1">
						<dt class="font-mono text-caption-10 text-dark-grey uppercase">topics</dt>
						<dd class="post-meta-value mt-6 flex flex-wrap gap-x-12 font-mono">
							{#each data.post.meta.tags as tag (tag)}
								<span class="text-dark-grey">#{tag}</span>
							{/each}
						</dd>
					</div>
				</dl>
			</header>

			<div class="prose-log" use:copyCodeAction use:postImages>
				{#if Component}<Component />{/if}
			</div>
		</div>
	</div>

	<p class="mt-72 text-center font-mono text-caption-20 text-dark-grey">— end —</p>

	<section
		class="mt-40 rounded-8 border border-mid-grey p-28 lg:p-36"
		aria-label="About the author"
	>
		<div class="flex items-start gap-20">
			<span
				aria-hidden="true"
				class="flex size-56 shrink-0 items-center justify-center rounded-8 bg-black-deep font-mono text-body-20 font-medium text-accent"
				>az</span
			>
			<div>
				<h2 class="font-mono text-body-30 font-medium">{profile.name}</h2>
				<p class="mt-8 max-w-[72ch] text-body-10 text-dark-grey">
					{profile.role}. {profile.tagline}
				</p>
				<div class="mt-16 flex gap-20 font-mono text-caption-10 uppercase">
					{#if profile.links.github}
						<a
							class="text-accent transition-colors hover:text-black"
							href={profile.links.github}
							target="_blank"
							rel="noopener noreferrer">github ↗</a
						>
					{/if}
					<a
						class="text-accent transition-colors hover:text-black"
						href={profile.links.linkedin}
						target="_blank"
						rel="noopener noreferrer">linkedin ↗</a
					>
				</div>
			</div>
		</div>
	</section>

	{#if data.latestPosts.length > 0}
		<section class="mt-64" aria-label="Latest posts">
			<h2 class="font-mono text-caption-10 text-dark-grey uppercase">latest posts</h2>
			<ul class="mt-16 border-t border-mid-grey">
				{#each data.latestPosts as post (post.slug)}
					<li class="border-b border-mid-grey">
						<a
							href={resolve(`/blog/${post.slug}`)}
							class="group flex items-baseline justify-between gap-24 py-16"
						>
							<span class="font-mono text-body-10 transition-colors group-hover:text-accent"
								>{post.title}</span
							>
							<span class="shrink-0 font-mono text-caption-10 text-dark-grey tabular-nums"
								>{post.date}</span
							>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<footer class="mt-64 border-t border-mid-grey pt-24">
		<a
			href={resolve('/blog')}
			class="font-mono text-caption-20 text-accent transition-colors hover:text-black"
			>← Back to blog</a
		>
	</footer>
</article>

<style>
	.post-title {
		font-size: clamp(1.5rem, 1.15rem + 1.4vw, 2rem);
		line-height: 1.15;
		letter-spacing: -0.01em;
	}

	.post-meta-value {
		position: relative;
		padding-left: 16px;
		font-size: 0.875rem;
	}

	.post-meta-value::before {
		content: '';
		position: absolute;
		left: 0;
		top: -5px;
		width: 9px;
		height: 15px;
		border-left: 1px solid var(--color-dark-grey);
		border-bottom: 1px solid var(--color-dark-grey);
	}

	/* Contents rail: sits in the left gutter of the centered column, sticky while
	   the post scrolls, starting at the title. Only shown once the gutter
	   (228px per side) fits next to the 1040px column. */
	.post-toc {
		display: none;
	}

	@media (min-width: 1500px) {
		.post-frame {
			display: grid;
		}
		.post-toc {
			display: block;
			grid-area: 1 / 1;
			position: sticky;
			top: 112px;
			align-self: start;
			width: 180px;
			margin-left: -228px;
			max-height: calc(100vh - 140px);
			overflow: auto;
		}
		.post-col {
			grid-area: 1 / 1;
			min-width: 0;
		}
	}

	:global {
		.prose-log {
			color: var(--color-black);
			font-size: 1.0625rem;
			line-height: 1.75;
		}

		.prose-log p {
			margin: 0 0 1.25rem;
		}

		.prose-log h1,
		.prose-log h2,
		.prose-log h3,
		.prose-log h4 {
			font-family: var(--font-mono);
			color: var(--color-black);
			line-height: 1.2;
			margin: 2.5rem 0 1rem;
			letter-spacing: -0.01em;
			scroll-margin-top: 120px;
		}
		.prose-log h1 {
			font-size: 1.75rem;
		}
		.prose-log h2 {
			font-size: 1.375rem;
			padding-bottom: 0.4rem;
			border-bottom: 1px solid var(--color-mid-grey);
		}
		.prose-log h3 {
			font-size: 1.15rem;
		}
		.prose-log h4 {
			font-size: 1rem;
		}

		.prose-log :not(pre) > code {
			font-family: var(--font-mono);
			font-size: 0.9em;
			background-color: var(--color-ghost-grey);
			color: var(--color-black);
			padding: 0.1em 0.4em;
			border-radius: var(--radius-4);
		}

		.prose-log pre {
			position: relative;
			border: 1px solid var(--color-black-deep);
			border-radius: var(--radius-8);
			padding: 1.25rem 1.1rem;
			overflow-x: auto;
			margin: 1.5rem 0;
			font-size: 0.875rem;
			line-height: 1.6;
		}
		.prose-log pre code {
			font-family: var(--font-mono);
			background: transparent;
			padding: 0;
		}

		.prose-log ul,
		.prose-log ol {
			margin: 0 0 1.25rem;
			padding-left: 1.5rem;
		}
		.prose-log ul {
			list-style: none;
			padding-left: 0;
		}
		.prose-log ul > li {
			position: relative;
			padding-left: 1.5rem;
			margin: 0.4rem 0;
		}
		.prose-log ul > li::before {
			content: '>';
			position: absolute;
			left: 0;
			color: var(--color-accent);
			font-family: var(--font-mono);
		}
		.prose-log ol > li {
			margin: 0.4rem 0;
		}
		.prose-log li > p {
			margin: 0;
		}

		.prose-log a {
			color: var(--color-accent);
			text-decoration: underline;
			text-underline-offset: 3px;
			transition: color 0.2s ease;
		}
		.prose-log a:hover {
			color: var(--color-black);
		}

		.prose-log blockquote {
			border-left: 3px solid var(--color-accent);
			padding: 0.25rem 0 0.25rem 1.25rem;
			margin: 1.5rem 0;
			color: var(--color-dark-grey);
		}
		.prose-log blockquote p {
			margin: 0;
		}

		.prose-log hr {
			border: 0;
			border-top: 1px solid var(--color-mid-grey);
			margin: 2.5rem 0;
		}

		.prose-log img {
			display: block;
			width: 100%;
			height: auto;
			border: 1px solid var(--color-mid-grey);
			border-radius: var(--radius-8);
			margin: 1.75rem 0 0.5rem;
		}

		.prose-log figure {
			margin: 1.75rem 0 0.5rem;
		}
		.prose-log figure img {
			margin: 0;
			cursor: zoom-in;
			transition: border-color 0.2s ease;
		}
		.prose-log figure img:hover {
			border-color: var(--color-accent);
		}
		.prose-log figure img:focus-visible {
			border-color: var(--color-accent);
			outline: 2px solid var(--color-accent);
			outline-offset: 2px;
		}
		.prose-log figcaption {
			margin-top: 0.5rem;
			font-family: var(--font-mono);
			font-size: 0.75rem;
			line-height: 1.5;
			color: var(--color-dark-grey);
		}

		.prose-log table {
			width: 100%;
			border-collapse: collapse;
			margin: 1.5rem 0;
			font-size: 0.95em;
		}
		.prose-log th,
		.prose-log td {
			border: 1px solid var(--color-mid-grey);
			padding: 0.5rem 0.75rem;
			text-align: left;
		}
		.prose-log th {
			background-color: var(--color-ghost-grey);
			font-family: var(--font-mono);
		}
	}
</style>
