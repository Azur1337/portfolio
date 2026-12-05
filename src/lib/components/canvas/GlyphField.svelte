<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { TARGET_ROWS, type AsciiRenderer, type AsciiRendererOptions } from 'azur-ascii-renderer';

	type HandModule = typeof import('azur-ascii-renderer/hand');

	const HAND_PHRASE = 'WEB · SYSTEMS · DESIGN · ENGINEERING · PERFORMANCE · ';

	interface Props {
		phrase?: string;

		background?: string;

		color?: string;

		interactive?: boolean;

		hand?: boolean;

		regionWidthFraction?: number;

		regionHeightFraction?: number;

		regionXFraction?: number;

		regionYFraction?: number;

		twinkle?: boolean;

		entrance?: boolean;

		cellScale?: number;

		class?: string;

		children?: Snippet;
	}

	let {
		phrase,
		background = '#181818',
		color = '#9e9e9e',
		interactive = true,
		hand: withHand = false,
		regionWidthFraction,
		regionHeightFraction,
		regionXFraction,
		regionYFraction,
		twinkle,
		entrance = true,
		cellScale = 1,
		class: className = '',
		children
	}: Props = $props();

	let canvasEl: HTMLCanvasElement | undefined;
	let renderer: AsciiRenderer | undefined;
	let fieldRect: DOMRect | undefined;
	let rafId = 0;
	let start = 0;
	let running = false;

	function frame(now: number) {
		if (!running) return;
		rafId = requestAnimationFrame(frame);
		renderer?.render(now - start);
	}

	function startLoop() {
		if (running || !renderer) return;
		running = true;
		rafId = requestAnimationFrame(frame);
	}

	function stopLoop() {
		if (!running) return;
		running = false;
		cancelAnimationFrame(rafId);
	}

	function refreshRect() {
		fieldRect = canvasEl?.getBoundingClientRect();
	}

	function onPointerMove(e: PointerEvent) {
		if (!renderer || !canvasEl || !interactive) return;
		if (!fieldRect) refreshRect();
		if (!fieldRect) return;
		renderer.pointer(e.clientX - fieldRect.left, e.clientY - fieldRect.top);
	}

	function onPointerEnter(e: PointerEvent) {
		refreshRect();
		if (!renderer || !canvasEl || !interactive || !fieldRect) return;
		renderer.pointer(e.clientX - fieldRect.left, e.clientY - fieldRect.top);
	}

	function onPointerLeave() {
		if (!renderer || !interactive) return;
		renderer.pointerClear();
	}

	function onPointerDown(e: PointerEvent) {
		if (!renderer || !canvasEl || !interactive) return;
		if (!fieldRect) refreshRect();
		if (!fieldRect) return;
		renderer.click(e.clientX - fieldRect.left, e.clientY - fieldRect.top);
	}

	$effect(() => {
		renderer?.setRegion({
			width: regionWidthFraction,
			height: regionHeightFraction,
			x: regionXFraction,
			y: regionYFraction
		});
	});

	onMount(() => {
		const canvas = canvasEl;
		if (!canvas) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		const buildOptions = (handBmp?: HandModule['hand']): AsciiRendererOptions => ({
			backgroundColor: background,
			color,
			backgroundTwinkle: twinkle,
			entrance: entrance && !reducedMotion,
			cellHeight: cellHeightPx(),
			phrase: phrase ?? 'AZUR · ',
			...(withHand && handBmp ? handBmp : {}),
			...(withHand ? { phrase: HAND_PHRASE } : {}),
			regionWidthFraction,
			regionHeightFraction,
			regionXFraction,
			regionYFraction
		});

		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		let created = false;
		let destroyed = false;

		const boot = async () => {
			if (created) return;
			created = true;
			const [mod, handMod] = await Promise.all([
				import('azur-ascii-renderer'),
				withHand ? import('azur-ascii-renderer/hand') : Promise.resolve(undefined)
			]);
			if (destroyed || !canvasEl) return;
			const r = mod.createAsciiRenderer(canvas, buildOptions(handMod?.hand));
			renderer = r;
			start = performance.now();
			resize();
			startLoop();
		};

		const io = new IntersectionObserver(
			(entries) => {
				if (!entries.some((e) => e.isIntersecting)) {
					stopLoop();
					return;
				}
				if (!created) {
					if (document.fonts) {
						document.fonts.load('16px GeistMono').then(boot).catch(boot);
					} else {
						boot();
					}
				} else {
					startLoop();
				}
			},
			{ rootMargin: '500px 0px' }
		);
		io.observe(canvas);

		const onWindowResize = () => {
			renderer?.setCellHeight(cellHeightPx());
			resize();
		};
		window.addEventListener('resize', onWindowResize);
		const onScroll = () => refreshRect();
		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			destroyed = true;
			io.disconnect();
			ro.disconnect();
			stopLoop();
			window.removeEventListener('resize', onWindowResize);
			window.removeEventListener('scroll', onScroll);
			renderer?.destroy();
			renderer = undefined;
		};
	});

	function cellHeightPx() {
		return (window.innerHeight / TARGET_ROWS) * cellScale;
	}

	function resize() {
		if (!canvasEl || !renderer) return;
		renderer.resize(canvasEl.clientWidth, canvasEl.clientHeight, window.devicePixelRatio);
		refreshRect();
	}
</script>

<div
	role="presentation"
	class="relative h-full w-full {className}"
	onpointermove={onPointerMove}
	onpointerenter={onPointerEnter}
	onpointerleave={onPointerLeave}
	onpointerdown={onPointerDown}
>
	<canvas bind:this={canvasEl} class="absolute inset-0 -z-10 h-full w-full"></canvas>
	{#if children}{@render children()}{/if}
</div>
