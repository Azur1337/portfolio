<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { browser } from '$app/environment';
	import { afterNavigate, beforeNavigate, goto } from '$app/navigation';

	interface Props {
		coverDuration?: number;

		holdDuration?: number;

		revealDuration?: number;
	}

	let { coverDuration = 720, holdDuration = 0, revealDuration = 720 }: Props = $props();

	const GLYPHS = [...'01<>[]{}()/\\|=+*#%&$@!?;:.~01ABCDEF0123456789'];
	const TARGET_CELL_W = 12;
	const TARGET_CELL_H = 17;
	const RAMP = 1 / 0.12;
	const OFFSET_SPAN = 0.88;
	const BG_THRESHOLD = 0.35;
	const GLYPH_FLOOR = 0.02;
	const FLASH_MODULO = 19;
	const LEVELS = 12;
	const REDUCED_DURATION = 180;

	const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
	const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
	const smooth01 = (t: number) => t * t * (3 - 2 * t);
	const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

	let canvasEl: HTMLCanvasElement | undefined;
	let ctx: CanvasRenderingContext2D | null = null;
	let paper = '#000';
	let ink = '#fff';

	let cols = 0;
	let rows = 0;
	let cellW = TARGET_CELL_W;
	let cellH = TARGET_CELL_H;
	let viewW = 0;
	let viewH = 0;
	let dpr = 1;
	let glyphIdx = new Uint8Array(0);
	let coverOffsets = new Float32Array(0);
	let revealOffsets = new Float32Array(0);
	let seeds = new Uint16Array(0);
	let periods = new Float32Array(0);
	let atlas: HTMLCanvasElement | undefined;
	let atlasCellW = 0;
	let atlasCellH = 0;

	let phase = $state<'idle' | 'cover' | 'reveal'>('idle');

	let phaseStart = 0;
	let rafId = 0;
	let running = false;
	let reducedMotion = false;
	let coverResolve: (() => void) | undefined;
	let revealResolve: (() => void) | undefined;

	let busy = false;

	let currentPath = '/';
	const swapSettlers = new SvelteSet<() => void>();

	function makeOffsets() {
		const corners = new Float32Array(35);
		for (let i = 0; i < corners.length; i++) corners[i] = Math.random();
		const cells = cols * rows;
		const raw = new Float32Array(cells);
		let min = Infinity;
		let max = -Infinity;
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				const gx = (x / cols) * 6;
				const gy = (y / rows) * 4;
				const xi = Math.floor(gx);
				const yi = Math.floor(gy);
				const fx = smooth01(gx - xi);
				const fy = smooth01(gy - yi);
				const v = yi * 7 + xi;
				const top = lerp(corners[v] ?? 0, corners[v + 1] ?? 0, fx);
				const bottom = lerp(corners[v + 7] ?? 0, corners[v + 8] ?? 0, fx);
				const value = lerp(top, bottom, fy) + (Math.random() - 0.5) * 0.08;
				raw[y * cols + x] = value;
				if (value < min) min = value;
				if (value > max) max = value;
			}
		}
		const span = max - min || 1;
		const out = new Float32Array(cells);
		for (let i = 0; i < cells; i++) out[i] = ((raw[i] - min) / span) * OFFSET_SPAN;
		return out;
	}

	function buildAtlas() {
		const src = atlas ?? document.createElement('canvas');
		atlas = src;
		const actx = src.getContext('2d');
		if (!actx) return;
		atlasCellW = Math.max(1, Math.round(cellW * dpr));
		atlasCellH = Math.max(1, Math.round(cellH * dpr));
		src.width = atlasCellW * GLYPHS.length;
		src.height = atlasCellH;
		actx.clearRect(0, 0, src.width, src.height);
		actx.font = `${Math.round(cellH * 0.86) * dpr}px GeistMono, ui-monospace, monospace`;
		actx.textAlign = 'center';
		actx.textBaseline = 'middle';
		actx.fillStyle = ink;
		for (let g = 0; g < GLYPHS.length; g++) {
			actx.fillText(GLYPHS[g], atlasCellW * (g + 0.5), atlasCellH * 0.54);
		}
	}

	function rebuildGrid(width: number, height: number) {
		if (!canvasEl || width <= 0 || height <= 0) return;
		ctx = canvasEl.getContext('2d');
		if (!ctx) return;
		dpr = Math.min(2, window.devicePixelRatio || 1);
		canvasEl.width = Math.max(1, Math.round(width * dpr));
		canvasEl.height = Math.max(1, Math.round(height * dpr));
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		viewW = width;
		viewH = height;

		cols = Math.max(1, Math.round(width / TARGET_CELL_W));
		rows = Math.max(1, Math.round(height / TARGET_CELL_H));
		cellW = width / cols;
		cellH = height / rows;

		const cells = cols * rows;
		if (glyphIdx.length !== cells) {
			glyphIdx = new Uint8Array(cells);
			seeds = new Uint16Array(cells);
			periods = new Float32Array(cells);
			for (let c = 0; c < cells; c++) {
				seeds[c] = Math.floor(65536 * Math.random());
				periods[c] = 70 + 120 * Math.random();
			}
			coverOffsets = makeOffsets();
			revealOffsets = makeOffsets();
		}
		for (let c = 0; c < cells; c++) glyphIdx[c] = (Math.random() * GLYPHS.length) | 0;
		buildAtlas();
	}

	function drawFrame(now: number): number {
		if (!ctx || !atlas || cols === 0 || rows === 0) return phase === 'idle' ? 1 : 0;
		const dissolving = phase === 'reveal';
		const duration = reducedMotion ? REDUCED_DURATION : dissolving ? revealDuration : coverDuration;
		const r = clamp01((now - phaseStart) / duration);

		ctx.clearRect(0, 0, viewW, viewH);
		ctx.globalAlpha = 1;
		ctx.fillStyle = paper;

		if (reducedMotion) {
			ctx.globalAlpha = dissolving ? 1 - r : r;
			ctx.fillRect(0, 0, viewW, viewH);
			ctx.globalAlpha = 1;
			return r;
		}

		const offsets = dissolving ? revealOffsets : coverOffsets;

		if (!dissolving && r >= 1) {
			ctx.fillRect(0, 0, viewW, viewH);
		} else {
			ctx.beginPath();
			for (let y = 0; y < rows; y++) {
				const rowY = Math.floor(y * cellH);
				const rowBase = y * cols;
				for (let x = 0; x < cols; x++) {
					const u = clamp01((r - (offsets[rowBase + x] ?? 0)) * RAMP);
					const covered = dissolving ? 1 - u : u;
					if (covered >= BG_THRESHOLD) {
						ctx.rect(Math.floor(x * cellW), rowY, Math.ceil(cellW) + 1, Math.ceil(cellH) + 1);
					}
				}
			}
			ctx.fill();
		}

		for (let y = 0; y < rows; y++) {
			const rowY = y * cellH;
			const rowBase = y * cols;
			for (let x = 0; x < cols; x++) {
				const idx = rowBase + x;
				const u = clamp01((r - (offsets[idx] ?? 0)) * RAMP);
				const depth = dissolving ? 1 - u : u;
				if (depth <= GLYPH_FLOOR) continue;
				const seed = seeds[idx] ?? 0;
				const tick = Math.floor((now + seed) / (periods[idx] || 100));
				const flash = (seed + tick) % FLASH_MODULO === 0;
				const osc = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(0.004 * now + seed));
				const bright = (u > 0 && u < 1) || flash ? 1 : osc;
				let level = Math.floor(bright * Math.min(1, 1.3 * depth) * LEVELS);
				if (level <= 0) continue;
				if (level >= LEVELS) level = LEVELS - 1;
				const g = (seed + tick) % GLYPHS.length;
				ctx.globalAlpha = (level + 1) / LEVELS;
				ctx.drawImage(
					atlas,
					g * atlasCellW,
					0,
					atlasCellW,
					atlasCellH,
					x * cellW,
					rowY,
					cellW,
					cellH
				);
			}
		}
		ctx.globalAlpha = 1;
		return r;
	}

	function loop(now: number) {
		if (!running) return;
		rafId = requestAnimationFrame(loop);
		const p = drawFrame(now);
		if (p < 1) return;
		if (phase === 'cover') {
			if (coverResolve) {
				coverResolve();
				coverResolve = undefined;
			}
		} else if (phase === 'reveal') {
			stopLoop();
			phase = 'idle';
			if (revealResolve) {
				revealResolve();
				revealResolve = undefined;
			}
		}
	}

	function startLoop() {
		if (running) return;
		running = true;
		rafId = requestAnimationFrame(loop);
	}

	function stopLoop() {
		running = false;
		cancelAnimationFrame(rafId);
		ctx?.clearRect(0, 0, viewW, viewH);
	}

	function beginCover(): Promise<void> {
		return new Promise((resolve) => {
			phase = 'cover';
			phaseStart = performance.now();
			coverResolve = resolve;
			startLoop();

			setTimeout(resolve, coverDuration + 1500);
		});
	}

	function beginReveal(): Promise<void> {
		return new Promise((resolve) => {
			phase = 'reveal';
			phaseStart = performance.now();
			revealResolve = resolve;
			startLoop();
			setTimeout(resolve, revealDuration + 1500);
		});
	}

	function settleSwap(): Promise<void> {
		return new Promise((resolve) => {
			const done = () => {
				swapSettlers.delete(done);
				clearTimeout(failsafe);
				resolve();
			};
			const failsafe = setTimeout(done, 5000);
			swapSettlers.add(done);
		});
	}

	async function runTransition(to: URL, replaceState = false) {
		busy = true;
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		try {
			const styles = getComputedStyle(document.documentElement);
			paper = styles.getPropertyValue('--ascii-transition-bg').trim() || '#000';
			ink = styles.getPropertyValue('--ascii-transition-color').trim() || '#fff';
			buildAtlas();
			document.documentElement.setAttribute('data-vt-loading', '');

			await beginCover();

			if (currentPath !== to.pathname) {
				const settled = settleSwap();

				goto(to.href, { keepFocus: true, replaceState }).catch(() => {});
				await settled;
			}

			await wait(holdDuration);
			await beginReveal();
		} finally {
			document.documentElement.removeAttribute('data-vt-loading');
			if (phase !== 'idle') {
				stopLoop();
				phase = 'idle';
			}
			busy = false;
		}
	}

	if (browser) {
		beforeNavigate((nav) => {
			if (busy) return;

			if (nav.type !== 'link' && nav.type !== 'popstate' && nav.type !== 'form') return;
			if (!nav.to || nav.willUnload) return;
			const to = nav.to.url;
			if (to.origin !== window.location.origin) return;

			if (to.pathname === currentPath) return;
			nav.cancel();
			void runTransition(to, nav.type === 'popstate');
		});

		afterNavigate(() => {
			currentPath = window.location.pathname;

			for (const settle of [...swapSettlers]) settle();

			if (busy && phase === 'cover' && coverResolve) {
				coverResolve();
				coverResolve = undefined;
			}
		});
	}

	onMount(() => {
		const canvas = canvasEl;
		if (!canvas) return;

		currentPath = window.location.pathname;

		document.fonts
			?.load(`${Math.round(TARGET_CELL_H * 0.86)}px GeistMono`)
			.then(buildAtlas)
			.catch(() => {});
		rebuildGrid(window.innerWidth, window.innerHeight);

		const ro = new ResizeObserver(() => {
			rebuildGrid(
				canvas.clientWidth || window.innerWidth,
				canvas.clientHeight || window.innerHeight
			);
		});
		ro.observe(canvas);

		return () => {
			ro.disconnect();
			stopLoop();
			phase = 'idle';
			busy = false;
			coverResolve?.();
			revealResolve?.();
			coverResolve = undefined;
			revealResolve = undefined;
			for (const settle of [...swapSettlers]) settle();
			atlas = undefined;
			ctx = null;
		};
	});

	const active = $derived(phase !== 'idle');
</script>

<canvas
	bind:this={canvasEl}
	aria-hidden="true"
	data-ascii-curtain={phase}
	class="fixed inset-0 z-[2147483647] h-full w-full {active
		? 'pointer-events-auto'
		: 'pointer-events-none opacity-0'}"
></canvas>
