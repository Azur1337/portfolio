<script lang="ts">
	import CtaPair from '$lib/components/CtaPair.svelte';
	import RollText from '$lib/components/RollText.svelte';
	import TextRings from '$lib/components/canvas/TextRings.svelte';
	import { email } from '$lib/email';
	import { status } from '$lib/data/status';
	import { resolve } from '$app/paths';

	interface Props {
		/** Dark terminal-styled footer (default); pass false for the light paper variant. */
		dark?: boolean;
	}

	let { dark = true }: Props = $props();

	const shell = $derived(dark ? 'bg-[#181818] text-white' : 'bg-off-white text-black');
	const blurb = $derived(dark ? 'text-white/50' : 'text-dark-grey');
	const pill = $derived(
		dark
			? 'inline-flex h-48 items-center rounded-lg border border-white/15 bg-black-deep/60 px-20 text-ghost-grey lowercase transition-colors group-hover:border-white/30 group-hover:text-white lg:px-24'
			: 'inline-flex h-48 items-center rounded-lg border border-mid-grey bg-white px-20 text-dark-grey lowercase transition-colors group-hover:text-black lg:px-24'
	);
	const colHeading = $derived(dark ? 'text-white/40' : 'text-dark-grey');
	const linkCls = $derived(
		dark
			? 'group w-fit text-white/70 transition-colors hover:text-white'
			: 'group w-fit text-black transition-colors hover:text-accent'
	);
	const rule = $derived(dark ? 'border-white/10' : 'border-mid-grey');
	const copyright = $derived(dark ? 'text-white/40' : 'text-dark-grey');

	const resourceLinks = [
		{ label: 'Blog', href: resolve('/blog'), external: false },
		{ label: 'GitHub', href: status.githubUrl, external: true },
		{ label: 'LinkedIn', href: status.linkedinUrl, external: true }
	];
	const legalLinks = [{ label: 'Imprint', href: resolve('/imprint'), external: false }];

	// Scroll-driven reveal stage (light variant only, like the reference site):
	// a sticky black viewport of text rings; a paper "eye" circle grows with
	// scroll progress, the copy fades in, then the stage releases into the
	// light footer below.
	let regionEl = $state<HTMLDivElement | undefined>();
	let progress = $state(0);
	let minSide = $state(800);

	$effect(() => {
		if (dark || !regionEl) return;
		const el = regionEl;
		const update = () => {
			const r = el.getBoundingClientRect();
			const total = r.height - innerHeight;
			progress = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
			minSide = Math.min(innerWidth, innerHeight);
		};
		let raf = 0;
		const onScroll = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(update);
		};
		update();
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll);
		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onScroll);
			cancelAnimationFrame(raf);
		};
	});

	const easeOut = (t: number) => 1 - (1 - t) ** 3;
	const eye = $derived(minSide * (0.1 + 0.8 * easeOut(progress)));
	const copyOpacity = $derived(Math.min(1, Math.max(0, (progress - 0.55) / 0.3)));
	const ringsScale = $derived(1 + 0.5 * easeOut(progress));
</script>

<footer id="footer" class={shell}>
	{#if !dark}
		<div
			bind:this={regionEl}
			class="reveal-region relative isolate hidden h-svh bg-black motion-safe:block lg:h-[180svh]"
		>
			<div class="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
				<div class="absolute inset-0" style="transform: scale({ringsScale})">
					<TextRings
						interactive={false}
						text="AZUR · FULLSTACK ENGINEER · WEB · SYSTEMS · DESIGN · "
						background="#000"
						ink="#f1eee7"
						maxFps={30}
					/>
				</div>
				<div
					class="reveal-eye relative flex items-center justify-center overflow-hidden rounded-full bg-off-white text-black"
					style="width: {eye}px; height: {eye}px"
				>
					<div
						class="flex w-[70%] flex-col items-center gap-28 text-center"
						style="opacity: {copyOpacity}"
					>
						<h2 class="text-headline-10 font-medium text-balance">
							Open for part-time<br />& freelance work.
						</h2>
						<a href="mailto:{email}" class="group inline-flex w-fit items-center">
							<CtaPair first="Say" second="Hello" />
						</a>
					</div>
				</div>
			</div>
		</div>
	{/if}
	<div class="mx-auto w-full max-w-[1920px] px-16 py-72 lg:px-80 lg:py-120">
		<div class="flex flex-col gap-48 lg:flex-row lg:items-start lg:justify-between lg:gap-64">
			<div class="flex max-w-[440px] flex-col gap-24">
				<div class="flex items-center gap-20">
					<svg
						class="size-56 shrink-0"
						viewBox="0 0 268 242"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
						aria-hidden="true"
					>
						<path
							d="M206.846 138C225.846 126.5 229.346 125.5 245.346 123M22.8465 210.5C99.0357 141.313 142.516 112.72 221.346 79M46.8465 179C112.48 122.703 149.937 99.4377 217.846 72M80.3465 140.5C131.395 100.514 160.528 83.9884 213.346 64.5M113.846 106C150.502 80.2193 171.421 69.5649 209.346 57M141.846 79C166.411 64.2682 180.43 58.1799 205.846 51M163.346 59.5C178.316 51.871 186.858 48.7182 202.346 45M119.346 78C150.052 57.2176 167.576 48.6289 199.346 38.5M125.846 65.5C152.522 48.4006 167.746 41.3339 195.346 33M131.846 54C155.068 39.7943 168.32 33.9235 192.346 27M138.346 42.5C157.922 31.1881 169.093 26.5132 189.346 21M144.346 32C160.083 23.3187 169.064 19.731 185.346 15.5M149.346 22C161.821 15.4233 168.94 12.7053 181.846 9.5M153.846 13C163.442 8.0017 168.918 5.93606 178.846 3.5M158.846 3.5C165.18 0.343179 168.794 -0.961439 175.346 -2.5M164.346 -5C167.417 -6.31534 169.169 -6.85893 172.346 -7.5M166.346 -12.5C166.346 -12.5 168.346 -13 168.846 -13M0.346466 241.5C85.7475 159.423 135.985 124.503 224.346 84.5M52.3465 208C131.846 143 166.846 119 229.346 92M100.846 182C163.346 136 178.749 126.361 233.346 100.5M168.846 148.5C202.346 125.5 209.346 121.5 239.346 112M217.846 146.5C234.626 136.533 237.717 135.667 251.846 133.5M224.346 156.5C240.385 146.917 243.34 146.083 256.846 144M229.346 166C245.385 156.417 248.34 155.583 261.846 153.5M251.846 166C259.496 163.317 260.905 163.083 267.346 162.5"
							stroke="currentColor"
							stroke-width="4"
						/>
					</svg>
					<p class="font-mono text-body-30 leading-[1.15] font-medium uppercase">
						Azur<br />Fullstack Engineer
					</p>
				</div>

				<p class="text-caption-20 {blurb}">
					Open for part-time & freelance work. The fastest way to reach me is email, I reply within
					a day or two.
				</p>

				<a
					href="mailto:{email}"
					class="group inline-flex w-fit items-center gap-8 font-mono text-body-10 whitespace-nowrap uppercase"
				>
					<span class={pill}>{email}</span>
					<CtaPair first="Say" second="Hello" light={dark} />
				</a>
			</div>

			<div class="flex gap-64 font-mono text-caption-20 uppercase lg:mr-[10vw]">
				<div class="flex flex-col gap-12">
					<p class={colHeading}>Resources</p>
					<!-- href is a mix of resolve()d internal paths and literal external URLs -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					{#each resourceLinks as link, li (link.label)}
						<a
							href={link.href}
							target={link.external ? '_blank' : undefined}
							rel={link.external ? 'noreferrer' : undefined}
							class={linkCls}
						>
							<RollText text={link.label} seed={li + 1} />
						</a>
					{/each}
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</div>
				<div class="flex flex-col gap-12">
					<p class={colHeading}>Legal</p>
					{#each legalLinks as link, li (link.label)}
						<a
							href={link.href}
							target={link.external ? '_blank' : undefined}
							rel={link.external ? 'noreferrer' : undefined}
							class={linkCls}
						>
							<RollText text={link.label} seed={li + resourceLinks.length + 1} />
						</a>
					{/each}
				</div>
			</div>
		</div>

		<div class="mt-48 border-t pt-20 font-mono text-caption-10 uppercase {rule} {copyright}">
			<p>© 2026 Azur</p>
		</div>
	</div>
</footer>
