<script lang="ts">
	import { onMount } from 'svelte';
	import { workspace } from '$lib/data/workspace';
	import Reveal from '$lib/components/Reveal.svelte';
	import ReplicaBoard from '$lib/components/ReplicaBoard.svelte';
	import ReplicaOps from '$lib/components/ReplicaOps.svelte';

	let { defaultTab = 'system' } = $props();
	let active = $state(
		Math.max(
			0,
			workspace.tabs.findIndex((t) => t.id === defaultTab)
		)
	);
	let lit = $state(false);
	const gates = $state<Record<string, boolean>>({});
	let connDs = $state<string[]>([]);
	let wireDs = $state<string[]>([]);
	let backDs = $state<string[]>([]);
	let accent = $state('#ff9100');
	let onAccent = $state('#232323');
	function setAccent(hex: string) {
		accent = hex;
		const r = parseInt(hex.slice(1, 3), 16);
		const g = parseInt(hex.slice(3, 5), 16);
		const b = parseInt(hex.slice(5, 7), 16);
		const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
		onAccent = lum > 0.6 ? '#232323' : '#f1eee7';
	}

	const productTab = workspace.tabs.find((t) => t.id === 'product');
	const navCol = productTab?.columns?.find((c) => c.kind === 'navtest');
	const uiCol = productTab?.columns?.find((c) => c.kind === 'uidesign');
	let navSel = $state(navCol?.kind === 'navtest' ? navCol.selected : 0);
	let uiSel = $state(uiCol?.kind === 'uidesign' ? uiCol.selected : 1);
	const navCount = navCol?.kind === 'navtest' ? navCol.models.length : 0;
	const uiCount = uiCol?.kind === 'uidesign' ? uiCol.steps.length : 0;
	const CYCLE_MS = 2800;
	let cycleTimer: ReturnType<typeof setInterval> | undefined;

	function tickCycle() {
		if (!lit || workspace.tabs[active].id !== 'product' || !navCount || !uiCount) return;
		navSel = (navSel + 1) % navCount;
		uiSel = (uiSel + 1) % uiCount;
	}

	function restartCycle() {
		clearInterval(cycleTimer);
		if (!reduce) cycleTimer = setInterval(tickCycle, CYCLE_MS);
	}

	function pickNav(i: number) {
		navSel = i;
		restartCycle();
	}

	function pickUi(i: number) {
		uiSel = i;
		restartCycle();
	}

	let sectionEl: HTMLElement | undefined;
	let rowEl: HTMLDivElement | undefined;
	const BAR_STIFFNESS = 340;
	const BAR_DAMPING = 23;
	const BAR_W_STIFFNESS = 420;
	const BAR_W_DAMPING = 41;
	const BAR_SETTLE_V = 12;
	const BAR_SETTLE_D = 0.4;
	const BAR_STRETCH_K = 0.000045;
	const BAR_STRETCH_MAX = 0.14;

	let bar = $state({ x: 0, w: 0, s: 1 });
	let barTarget = { x: 0, w: 0 };
	let barVelX = 0;
	let barVelW = 0;
	let barRaf = 0;
	let barLastT = 0;
	let barFlying = false;
	let leavingId = $state<string | null>(null);
	let enteringId = $state<string | null>(null);
	let lifted = $state(false);
	let capTab = $derived(leavingId ? workspace.tabs.findIndex((t) => t.id === leavingId) : active);
	let boardsEl: HTMLDivElement | undefined;
	let connSvg: SVGSVGElement | undefined;

	const OUT_MS = 600;
	const IN_MS = 840;

	let swapTimer: ReturnType<typeof setTimeout> | undefined;
	let settleTimer: ReturnType<typeof setTimeout> | undefined;
	let exitEndsAt = 0;
	let raf = 0;
	let reduce = false;

	const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

	function tabButtons(): HTMLElement[] {
		return rowEl ? [...rowEl.querySelectorAll<HTMLElement>('[role="tab"]')] : [];
	}

	function measureBar() {
		const btn = tabButtons()[active];
		if (!btn) return null;
		return { x: btn.offsetLeft, w: btn.offsetWidth };
	}

	function syncBar(instant: boolean) {
		const m = measureBar();
		if (!m) return;
		if (instant || reduce || !barRaf) {
			cancelAnimationFrame(barRaf);
			barRaf = 0;
			barFlying = false;
			barVelX = 0;
			barVelW = 0;
			barTarget = m;
			bar.x = m.x;
			bar.w = m.w;
			bar.s = 1;
			return;
		}
		barTarget = m;
		const dx = Math.abs(m.x - bar.x);
		const dw = Math.abs(m.w - bar.w);
		if (!barFlying && (dx > BAR_SETTLE_D || dw > BAR_SETTLE_D)) barFlying = true;
	}

	function moveBar() {
		const m = measureBar();
		if (!m) return;
		barTarget = m;
		if (reduce) {
			syncBar(true);
			return;
		}
		barFlying = true;
		if (!barRaf) {
			barLastT = performance.now();
			barRaf = requestAnimationFrame(barStep);
		}
	}

	function barStep(now: number) {
		const dt = Math.min((now - barLastT) / 1000, 0.05);
		barLastT = now;
		if (barFlying) {
			barVelX += (-BAR_STIFFNESS * (bar.x - barTarget.x) - BAR_DAMPING * barVelX) * dt;
			bar.x += barVelX * dt;
			barVelW += (-BAR_W_STIFFNESS * (bar.w - barTarget.w) - BAR_W_DAMPING * barVelW) * dt;
			bar.w += barVelW * dt;
			bar.s = 1 + Math.min(Math.abs(barVelX) * BAR_STRETCH_K, BAR_STRETCH_MAX);
			const dx = Math.abs(bar.x - barTarget.x);
			const dw = Math.abs(bar.w - barTarget.w);
			const landed =
				dx < BAR_SETTLE_D &&
				dw < BAR_SETTLE_D &&
				Math.abs(barVelX) < BAR_SETTLE_V &&
				Math.abs(barVelW) < BAR_SETTLE_V;
			if (landed) {
				bar.x = barTarget.x;
				bar.w = barTarget.w;
				bar.s = 1;
				barVelX = 0;
				barVelW = 0;
				barFlying = false;
			}
		}
		if (barFlying) {
			barRaf = requestAnimationFrame(barStep);
		} else {
			barRaf = 0;
		}
	}

	function panelIsOn(i: number): boolean {
		const id = workspace.tabs[i].id;
		if (id === enteringId) return true;
		return !leavingId && !enteringId && active === i && lit;
	}

	function select(i: number) {
		if (i === active) return;
		clearTimeout(swapTimer);
		clearTimeout(settleTimer);

		if (reduce) {
			leavingId = null;
			enteringId = null;
			lifted = false;
			active = i;
			moveBar();
			requestAnimationFrame(() => requestAnimationFrame(layout));
			return;
		}

		if (leavingId === workspace.tabs[i].id) {
			leavingId = null;
			settleTimer = setTimeout(() => (lifted = false), IN_MS);
		} else if (enteringId) {
			leavingId = enteringId;
			enteringId = null;
			exitEndsAt = Date.now() + OUT_MS;
			lifted = true;
		} else if (!leavingId) {
			leavingId = workspace.tabs[active].id;
			exitEndsAt = Date.now() + OUT_MS;
			lifted = true;
		}

		active = i;
		moveBar();

		if (leavingId) {
			const wait = Math.max(0, exitEndsAt - Date.now());
			swapTimer = setTimeout(() => {
				leavingId = null;
				enteringId = workspace.tabs[i].id;
				requestAnimationFrame(() => requestAnimationFrame(layout));
			}, wait);
			settleTimer = setTimeout(() => {
				lifted = false;
			}, wait + IN_MS);
		}
	}

	function onRowKeydown(e: KeyboardEvent) {
		const last = workspace.tabs.length - 1;
		let next: number | null = null;
		if (e.key === 'ArrowRight') next = active === last ? 0 : active + 1;
		else if (e.key === 'ArrowLeft') next = active === 0 ? last : active - 1;
		else if (e.key === 'Home') next = 0;
		else if (e.key === 'End') next = last;
		if (next === null) return;
		e.preventDefault();
		select(next);
		tabButtons()[next]?.focus();
	}

	function toggleGate(id: string) {
		gates[id] = !(gates[id] ?? true);
		requestAnimationFrame(layout);
	}

	const flowOffsets = (() => {
		const offs: number[] = [];
		let acc = 0;
		for (const ph of workspace.tabs.find((t) => t.id === 'ops')?.flow ?? []) {
			offs.push(acc);
			acc += ph.steps.filter((st) => !st.gate).length;
		}
		return offs;
	})();

	type Box = { x: number; y: number; w: number; h: number; el: HTMLElement };
	const R = (v: number) => Math.round(v * 2) / 2;

	function rounded(pts: [number, number][], r = 8): string {
		const p = pts.filter((pt, i) => {
			if (i === 0 || i === pts.length - 1) return true;
			const [a, c] = [pts[i - 1], pts[i + 1]];
			return !((a[0] === pt[0] && pt[0] === c[0]) || (a[1] === pt[1] && pt[1] === c[1]));
		});
		return p.reduce((d, pt, i) => {
			if (i === 0) return `M${pt[0]} ${pt[1]}`;
			if (i === p.length - 1) return `${d} L${pt[0]} ${pt[1]}`;
			const [px, py] = p[i - 1];
			const [nx, ny] = p[i + 1];
			const k1 = Math.min(r, Math.hypot(pt[0] - px, pt[1] - py) / 2);
			const k2 = Math.min(r, Math.hypot(nx - pt[0], ny - pt[1]) / 2);
			const ux = Math.sign(pt[0] - px);
			const uy = Math.sign(pt[1] - py);
			const vx = Math.sign(nx - pt[0]);
			const vy = Math.sign(ny - pt[1]);
			return `${d} L${R(pt[0] - ux * k1)} ${R(pt[1] - uy * k1)} Q${pt[0]} ${pt[1]} ${R(pt[0] + vx * k2)} ${R(pt[1] + vy * k2)}`;
		}, '');
	}

	function fwd(A: Box, B: Box): string {
		if (B.x >= A.x + A.w - 2) {
			const ax = A.x + A.w;
			const ay = A.y + A.h / 2;
			const bx = B.x;
			const by = B.y + B.h / 2;
			const mx = R((ax + bx) / 2);
			return rounded([
				[ax, ay],
				[mx, ay],
				[mx, by],
				[bx, by]
			]);
		}
		const sx = A.x + A.w / 2;
		const sy = A.y + A.h;
		const ey = B.y;
		const my = ey - sy > 40 ? ey - 9 : (sy + ey) / 2;
		const ex = sx > B.x + 6 && sx < B.x + B.w - 6 ? sx : B.x + B.w / 2;
		return rounded([
			[sx, sy],
			[sx, my],
			[ex, my],
			[ex, ey]
		]);
	}

	function backPath(G: Box, T: Box, lane: number): string {
		const gutter = T.x - 10 - lane * 6;
		const ty = T.y + T.h / 2;
		return rounded([
			[G.x, G.y + G.h / 2],
			[gutter, G.y + G.h / 2],
			[gutter, ty],
			[T.x, ty]
		]);
	}

	function boxOf(el: HTMLElement, rect: DOMRect): Box {
		const r = el.getBoundingClientRect();
		return { x: r.left - rect.left, y: r.top - rect.top, w: r.width, h: r.height, el };
	}

	function layout() {
		if (!boardsEl || !connSvg) return;
		if (!panelIsOn(active)) return;
		const rect = boardsEl.getBoundingClientRect();
		if (rect.width === 0 || rect.height === 0) return;
		connSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
		const t = workspace.tabs[active];
		const conns: string[] = [];
		for (const l of t.links ?? []) {
			const a = boardsEl.querySelector<HTMLElement>(`[data-ws-node="${l.from}"]`);
			const b = boardsEl.querySelector<HTMLElement>(`[data-ws-node="${l.to}"]`);
			if (!a || !b) continue;
			conns.push(fwd(boxOf(a, rect), boxOf(b, rect)));
		}
		const wires: string[] = [];
		const backs: string[] = [];
		if (t.flow) {
			const boxes = [...boardsEl.querySelectorAll<HTMLElement>('[data-flow-node]')].map((el) =>
				boxOf(el, rect)
			);
			for (let i = 0; i < boxes.length - 1; i++) wires.push(fwd(boxes[i], boxes[i + 1]));
			let lane = 0;
			for (const b of boxes) {
				const id = b.el.dataset.flowNode;
				if (!id || gates[id] !== false) continue;
				const target = boxes.find((x) => x.el.dataset.flowNode === `${b.el.dataset.back}-1`);
				if (target) backs.push(backPath(b, target, lane));
				lane += 1;
			}
		}
		connDs = conns;
		wireDs = wires;
		backDs = backs;
	}

	function activePanel(): HTMLElement | null | undefined {
		return boardsEl?.querySelector<HTMLElement>(`#ws-board-${workspace.tabs[active].id}`);
	}

	function onBoardPointer(e: PointerEvent) {
		if (reduce) return;
		const panel = activePanel();
		if (!panel) return;
		for (const c of panel.querySelectorAll<HTMLElement>('.ws-card, .ws-step-card')) {
			const r = c.getBoundingClientRect();
			const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
			const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
			c.style.setProperty('--rot', `${clamp(dx * 2, -1.2, 1.2).toFixed(2)}deg`);
			c.style.setProperty('--ty', `${clamp(dy * 3, -2, 2).toFixed(2)}px`);
		}
		if (!raf)
			raf = requestAnimationFrame(() => {
				raf = 0;
				layout();
			});
	}

	function onBoardLeave() {
		activePanel()
			?.querySelectorAll<HTMLElement>('.ws-card, .ws-step-card')
			.forEach((c) => {
				c.style.setProperty('--rot', '0deg');
				c.style.setProperty('--ty', '0px');
			});
		layout();
	}

	onMount(() => {
		reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		syncBar(true);

		const ro = new ResizeObserver(() => {
			syncBar(false);
			layout();
		});
		if (rowEl) ro.observe(rowEl);
		if (boardsEl) ro.observe(boardsEl);

		const io = new IntersectionObserver(
			(entries) => {
				if (!entries.some((e) => e.isIntersecting) || lit) return;
				lit = true;
				io.disconnect();
				requestAnimationFrame(layout);
			},
			{ rootMargin: '200px 0px' }
		);
		if (sectionEl) io.observe(sectionEl);

		const onResize = () => {
			syncBar(false);
			layout();
		};
		window.addEventListener('resize', onResize);

		if (!reduce) restartCycle();

		return () => {
			clearTimeout(swapTimer);
			clearTimeout(settleTimer);
			clearInterval(cycleTimer);
			cancelAnimationFrame(raf);
			cancelAnimationFrame(barRaf);
			ro.disconnect();
			io.disconnect();
			window.removeEventListener('resize', onResize);
		};
	});
</script>

<section
	id="workspace"
	class="relative bg-off-white py-72 text-black lg:py-160"
	style="--ws-primary: {accent}; --ws-on-accent: {onAccent}; --color-status: {accent};"
	bind:this={sectionEl}
>
	<div class="mx-auto flex w-full max-w-[1600px] flex-col gap-48 px-16 lg:gap-64 lg:px-80">
		<div class="flex flex-col gap-24">
			<Reveal>
				<h2 class="text-headline-10 font-normal">{workspace.title}</h2>
			</Reveal>
			<Reveal>
				<p class="max-w-[56ch] text-body-20 text-black/50">{workspace.subtext}</p>
			</Reveal>
		</div>

		<div class="flex flex-col gap-16">
			<p class="-mb-8 font-mono text-caption-10 font-medium text-status uppercase">
				{workspace.eyebrow}
			</p>
			<div
				bind:this={rowEl}
				role="tablist"
				aria-label="Workspace views"
				tabindex="-1"
				onkeydown={onRowKeydown}
				class="relative flex flex-wrap gap-x-32 border-b border-mid-grey"
			>
				{#each workspace.tabs as t, i (t.id)}
					<button
						role="tab"
						id="ws-tab-{t.id}"
						aria-selected={active === i}
						aria-controls="ws-board-{t.id}"
						tabindex={active === i ? 0 : -1}
						onclick={() => select(i)}
						class="flex items-start gap-6 pb-12 font-sans text-body-20 font-light transition-colors {active ===
						i
							? 'text-black'
							: 'text-black/40 hover:text-black'}"
					>
						<span
							class="font-mono text-caption-10 leading-none {active === i
								? 'text-status'
								: 'text-black/30'}"
						>
							{t.num}
						</span>
						<span>{t.label}</span>
					</button>
				{/each}
				<span
					class="ws-bar"
					style="width: {bar.w}px; transform: translateX({bar.x}px) scaleX({bar.s});"
					aria-hidden="true"
				></span>
			</div>
			<div
				class="ws-captions flex flex-wrap items-baseline justify-between gap-x-24 gap-y-8 {panelIsOn(
					capTab
				)
					? 'is-on'
					: ''}"
			>
				<p class="font-mono text-caption-10 whitespace-pre text-black/50 uppercase">
					{workspace.tabs[capTab].headerLeft}
				</p>
				<p class="font-mono text-caption-10 text-black/50 uppercase">
					{workspace.tabs[capTab].headerRight}
				</p>
			</div>
		</div>

		<div
			bind:this={boardsEl}
			role="presentation"
			onpointermove={onBoardPointer}
			onpointerleave={onBoardLeave}
			style="--ws-accent: {accent}; --ws-on-accent: {onAccent}"
			class="ws-boards relative grid {lifted ? 'ws-lift' : ''}"
		>
			<svg bind:this={connSvg} class="ws-conns" aria-hidden="true">
				{#each connDs as d, i (i)}
					<path class="ws-conn" {d} />
				{/each}
				{#each backDs as d, i (i)}
					<path class="ws-back" {d} />
				{/each}
				{#each wireDs as d, i (i)}
					<path class="ws-wire" pathLength="1" {d} />
				{/each}
				{#each wireDs as d, i (i)}
					<path class="ws-pulse" pathLength="1" {d} />
				{/each}
			</svg>

			{#each workspace.tabs as t, i (t.id)}
				<div
					id="ws-board-{t.id}"
					role="tabpanel"
					aria-labelledby="ws-tab-{t.id}"
					inert={!panelIsOn(i)}
					hidden={t.id !== workspace.tabs[active].id && t.id !== leavingId}
					class="ws-panel relative z-10 col-start-1 row-start-1 {panelIsOn(i) ? 'is-on' : ''}"
				>
					{#if t.id === 'system'}
						<ReplicaBoard onAccent={setAccent} />
					{:else if t.columns}
						<div
							class="grid grid-cols-1 gap-32 md:grid-cols-2 {t.columns.length === 4
								? 'xl:grid-cols-4'
								: 'xl:grid-cols-3'}"
						>
							{#each t.columns as c (c.id)}
								<div data-ws-node={c.id} class="ws-card">
									{#if c.kind === 'notes'}
										<p class="ws-label">{c.title}</p>
										<div class="mt-12 flex flex-col gap-10">
											{#each c.lines as l, li (li)}
												<p class="text-body-10 text-black/50">
													{#if l.bullet}<span class="mr-6 text-status" aria-hidden="true">●</span
														>{/if}
													{l.text}
												</p>
											{/each}
										</div>
										<p class="ws-note mt-12">
											{#if c.note.ai}<span class="ws-ai">AI</span>
											{/if}{c.note.text}
										</p>
									{:else if c.kind === 'navtest'}
										<div class="flex items-baseline justify-between gap-8">
											<p class="ws-label">{c.title}</p>
											<p class="ws-badge">{c.badge}</p>
										</div>
										<div class="mt-12 flex gap-6" role="radiogroup" aria-label={c.title}>
											{#each c.models as m, mi (mi)}
												<button
													type="button"
													role="radio"
													aria-checked={navSel === mi}
													aria-label={m.label}
													onclick={() => pickNav(mi)}
													class="ws-nav {navSel === mi ? 'is-sel' : ''}"
												>
													{@render navArt(mi)}
												</button>
											{/each}
										</div>
										<p class="ws-note mt-12">
											{#if c.note.ai}<span class="ws-ai">AI</span>
											{/if}{c.note.text}
										</p>
										<p class="ws-label mt-8">{c.models[navSel]?.label}</p>
									{:else if c.kind === 'uidesign'}
										<div class="flex items-baseline justify-between gap-8">
											<p class="ws-label">{c.title}</p>
											<p class="ws-badge">{c.badge}</p>
										</div>
										<div class="mt-12 flex flex-wrap gap-6" role="radiogroup" aria-label={c.title}>
											{#each c.steps as s, si (s.n)}
												<button
													type="button"
													role="radio"
													aria-checked={uiSel === si}
													aria-label="{s.label}: {s.caption}"
													onclick={() => pickUi(si)}
													class="ws-ui {uiSel === si ? 'is-sel' : ''}"
												>
													<span class="text-black/50">{s.n}</span>
													{s.label}
													{#if s.ai}<span class="ws-ai">AI</span>{/if}
												</button>
											{/each}
										</div>
										<div class="ws-stage" aria-hidden="true">
											{@render stageArt(uiSel)}
										</div>
										<p class="ws-note mt-8">
											{c.steps[uiSel]?.label} · {c.steps[uiSel]?.caption}
										</p>
									{:else if c.kind === 'shipped'}
										<p class="ws-label">{c.title}</p>
										<p class="ws-status mt-12">{c.status}</p>
										<div class="mt-12 flex flex-col gap-8">
											{#each c.metrics as m (m.unit)}
												<p class="flex items-baseline gap-8">
													<span class="ws-metric-v">{m.value}</span>
													<span class="ws-metric-u">{m.unit}</span>
												</p>
											{/each}
										</div>
										<p class="ws-note mt-12">
											{#if c.gate.ai}<span class="ws-ai">AI</span>
											{/if}{c.gate.text}
										</p>
									{:else if c.kind === 'cards'}
										<p class="text-body-10 text-black/50">{c.title}</p>
										<div class="mt-12 flex flex-col gap-10">
											{#each c.cards as cd, ci (cd.name)}
												<div data-ws-node="{c.id}-{ci + 1}" class="ws-subcard">
													<p class="text-body-10 font-medium">{cd.name}</p>
													<p class="text-caption-10 text-black/50">{cd.sub}</p>
												</div>
											{/each}
										</div>
										<p class="ws-note mt-12">
											{#if c.note.ai}<span class="ws-ai">AI</span>
											{/if}{c.note.text}
										</p>
									{:else if c.kind === 'tokens'}
										<div class="flex items-baseline justify-between gap-8">
											<p class="ws-label">{c.title}</p>
											<p class="ws-badge">{c.badge}</p>
										</div>
										<div class="mt-12 flex flex-wrap gap-6">
											{#each c.tags as tag (tag)}
												<span class="ws-tag">{tag}</span>
											{/each}
										</div>
										<ul class="mt-12 flex flex-col gap-4">
											{#each c.bullets as b (b)}
												<li class="text-caption-10 text-black/50">· {b}</li>
											{/each}
										</ul>
										<div
											class="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6"
											role="radiogroup"
											aria-label="Board accent token"
										>
											{#each c.swatches as s (s.name)}
												<button
													type="button"
													role="radio"
													aria-checked={accent === s.hex}
													class="ws-tok {accent === s.hex ? 'is-on' : ''}"
													style="--sw: {s.hex}"
													onclick={() => setAccent(s.hex)}
												>
													<i aria-hidden="true"></i>
													<code class="ws-code">{s.name}</code>
												</button>
											{/each}
											<code class="ws-code ws-tokval">$interactive {accent}</code>
										</div>
										<p class="ws-note mt-12">
											{#if c.note.ai}<span class="ws-ai">AI</span>
											{/if}{c.note.text}
										</p>
									{:else if c.kind === 'local'}
										<div class="flex items-baseline justify-between gap-8">
											<p class="ws-label">{c.title}</p>
											<p class="ws-badge">{c.badge}</p>
										</div>
										<div class="mt-12 flex flex-wrap gap-6">
											{#each c.tags as tag (tag)}
												<span class="ws-tag">{tag}</span>
											{/each}
										</div>
										<ul class="mt-12 flex flex-col gap-4">
											{#each c.bullets as b (b)}
												<li class="text-caption-10 text-black/50">· {b}</li>
											{/each}
										</ul>
										<div class="ws-preview mt-12">
											<span class="ws-btn">Button <span class="ws-btn-tag">Stable</span></span>
											<span class="ws-toggle" aria-hidden="true"></span>
											<span class="ws-ai-tag"><span class="ws-ai">AI</span> label</span>
										</div>
										<div class="ws-ladder mt-12">
											<span>LABS</span>
											<span>PREVIEW</span>
											<span class="is-stable">STABLE</span>
											<span class="ws-sign">◆ a person signs Stable</span>
										</div>
										<p class="ws-note mt-12">
											{#if c.note.ai}<span class="ws-ai">AI</span>
											{/if}{c.note.text}
										</p>
									{/if}
								</div>
							{/each}
						</div>
					{/if}

					{#if t.id === 'ops'}
						<ReplicaOps />
					{:else if t.flow}
						<div class="grid grid-cols-1 gap-32 md:grid-cols-2 xl:grid-cols-4">
							{#each t.flow as ph, pi (ph.id)}
								<div class="flex flex-col gap-16">
									<div>
										<p class="ws-label">{ph.title}</p>
										<p class="ws-sub">{ph.sub}</p>
									</div>
									{#each ph.steps as s, si (s.id)}
										{#if s.gate}
											<button
												data-flow-node={s.id}
												data-back={s.back}
												aria-pressed={gates[s.id] ?? true}
												onclick={() => toggleGate(s.id)}
												class="ws-gate"
											>
												<span class="ws-gate-d" aria-hidden="true"></span>
												<span class="ws-gate-q">{s.title}</span>
												<span class="ws-yes">{(gates[s.id] ?? true) ? 'Yes' : 'No'}</span>
											</button>
										{:else}
											<div
												data-flow-node={s.id}
												class="ws-step-card {lit ? 'is-on' : ''}"
												style="--sd: {flowOffsets[pi] + si}"
											>
												<p class="text-body-10 font-medium">
													<span class="mr-6 text-status" aria-hidden="true">✓</span>
													{s.title}
													{#if s.ai}<span class="ws-ai">AI</span>{/if}
												</p>
												<p class="mt-4 text-caption-10 text-black/50">{s.sub}</p>
											</div>
										{/if}
									{/each}
								</div>
							{/each}
						</div>
						{#if t.foot}
							<p class="ws-note mt-32">
								{#if t.foot.ai}<span class="ws-ai">AI</span>
								{/if}{t.foot.text}
							</p>
						{/if}
					{/if}
				</div>
			{/each}
		</div>
	</div>
</section>

{#snippet navArt(i: number)}
	{#if i === 0}
		<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor">
			<rect x="4" y="4" width="15.6" height="72" />
			<rect x="22.6" y="4" width="33.4" height="72" />
		</svg>
	{:else if i === 1}
		<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor">
			<rect x="4" y="4" width="52" height="12.96" />
			<rect x="4" y="19.96" width="52" height="56.04" />
		</svg>
	{:else if i === 2}
		<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor">
			<rect x="4" y="4" width="52" height="12.96" />
			<rect x="4" y="19.96" width="52" height="12.96" />
			<rect x="4" y="35.92" width="52" height="40.08" />
		</svg>
	{:else if i === 3}
		<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor">
			<rect x="4" y="4" width="52" height="10.08" />
			<rect x="4" y="17.08" width="52" height="7.2" />
			<rect x="4" y="27.28" width="52" height="48.72" />
		</svg>
	{:else if i === 4}
		<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false" fill="currentColor">
			<rect x="4" y="4" width="52" height="11.52" />
			<rect x="4" y="18.52" width="52" height="5.76" />
			<rect x="4" y="27.28" width="52" height="48.72" />
		</svg>
	{/if}
{/snippet}

{#snippet stageArt(i: number)}
	{#if i === 0}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="8" width="180" height="80" stroke-dasharray="4 3" />
			<line x1="20" y1="22" x2="90" y2="22" stroke-dasharray="4 3" />
			<line x1="20" y1="32" x2="70" y2="32" stroke-dasharray="4 3" />
			<rect x="20" y="44" width="70" height="34" stroke-dasharray="4 3" />
			<rect x="100" y="22" width="80" height="56" stroke-dasharray="4 3" />
		</svg>
	{:else if i === 1}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="8" width="180" height="80" />
			<line x1="10" y1="24" x2="190" y2="24" />
			<line x1="70" y1="24" x2="70" y2="88" stroke-opacity="0.35" />
			<line x1="130" y1="24" x2="130" y2="88" stroke-opacity="0.35" />
			<line x1="10" y1="56" x2="190" y2="56" stroke-opacity="0.35" />
			<rect x="16" y="30" width="48" height="52" />
			<rect x="76" y="30" width="108" height="20" />
			<rect x="76" y="62" width="108" height="20" />
		</svg>
	{:else if i === 2}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="8" width="180" height="80" />
			<rect x="20" y="24" width="44" height="24" />
			<rect x="84" y="24" width="44" height="24" />
			<rect x="148" y="24" width="32" height="24" />
			<line x1="66" y1="36" x2="80" y2="36" />
			<polyline points="76,32 80,36 76,40" />
			<line x1="130" y1="36" x2="144" y2="36" />
			<polyline points="140,32 144,36 140,40" />
			<rect x="20" y="60" width="160" height="20" />
		</svg>
	{:else if i === 3}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="8" width="180" height="80" />
			<rect x="20" y="20" width="30" height="12" />
			<rect x="58" y="20" width="50" height="12" />
			<line x1="62" y1="26" x2="90" y2="26" />
			<rect x="116" y="20" width="24" height="12" rx="6" />
			<circle cx="134" cy="26" r="4" />
			<rect x="20" y="42" width="76" height="38" />
			<line x1="26" y1="52" x2="70" y2="52" />
			<line x1="26" y1="60" x2="60" y2="60" />
			<rect x="104" y="42" width="76" height="38" />
			<line x1="110" y1="52" x2="150" y2="52" />
			<line x1="110" y1="60" x2="140" y2="60" />
		</svg>
	{:else if i === 4}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="8" width="180" height="80" />
			<rect x="20" y="18" width="36" height="12" rx="2" />
			<text x="24" y="26.5" font-size="7" fill="currentColor" stroke="none">default</text>
			<rect x="60" y="18" width="32" height="12" rx="2" />
			<text x="64" y="26.5" font-size="7" fill="currentColor" stroke="none">hover</text>
			<rect x="96" y="18" width="32" height="12" rx="2" />
			<text x="100" y="26.5" font-size="7" fill="currentColor" stroke="none">active</text>
			<rect x="132" y="18" width="40" height="12" rx="2" stroke-dasharray="3 2" />
			<text x="136" y="26.5" font-size="7" fill="currentColor" stroke="none">disabled</text>
			<rect x="20" y="44" width="52" height="16" />
			<rect x="80" y="44" width="52" height="16" stroke-dasharray="3 2" />
			<line x1="20" y1="70" x2="120" y2="70" />
			<line x1="20" y1="78" x2="90" y2="78" />
		</svg>
	{:else if i === 5}
		<svg
			viewBox="0 0 200 96"
			aria-hidden="true"
			focusable="false"
			fill="none"
			stroke="currentColor"
		>
			<rect x="10" y="14" width="120" height="72" />
			<line x1="10" y1="26" x2="130" y2="26" />
			<rect x="16" y="32" width="30" height="48" />
			<line x1="52" y1="38" x2="122" y2="38" />
			<line x1="52" y1="46" x2="110" y2="46" />
			<rect x="52" y="54" width="70" height="26" />
			<line x1="134" y1="50" x2="142" y2="50" />
			<polyline points="138,46 142,50 138,54" />
			<rect x="146" y="14" width="44" height="72" rx="4" />
			<line x1="146" y1="26" x2="190" y2="26" />
			<line x1="152" y1="34" x2="184" y2="34" />
			<line x1="152" y1="42" x2="178" y2="42" />
			<rect x="152" y="50" width="32" height="30" />
		</svg>
	{/if}
{/snippet}

<style>
	section::before {
		content: '';
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(
			-45deg,
			transparent 0 6px,
			color-mix(in srgb, var(--color-black) 4%, transparent) 6px 7px
		);
		mask-image: radial-gradient(60% 50% at 85% 0%, black, transparent 70%);
		pointer-events: none;
	}

	.ws-panel {
		opacity: 0;
		filter: blur(10px);
		transition:
			opacity 600ms ease-in,
			filter 600ms ease-in;
	}
	.ws-panel.is-on {
		opacity: 1;
		filter: blur(0);
		transition:
			opacity 840ms cubic-bezier(0.22, 1, 0.36, 1),
			filter 840ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.ws-captions {
		opacity: 0;
		filter: blur(10px);
		transition:
			opacity 600ms ease-in,
			filter 600ms ease-in;
	}
	.ws-captions.is-on {
		opacity: 1;
		filter: blur(0);
		transition:
			opacity 840ms cubic-bezier(0.22, 1, 0.36, 1),
			filter 840ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.ws-boards {
		transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
	}
	.ws-lift {
		transform: translateY(-6px);
	}

	.ws-bar {
		position: absolute;
		bottom: -1px;
		left: 0;
		height: 2px;
		background: var(--color-status);
		transform-origin: center bottom;
		will-change: transform;
	}

	.ws-card {
		--base: 0deg;
		position: relative;
		padding: 16px;
		background: color-mix(in srgb, var(--color-accent) 7%, transparent);
		transform: translateY(var(--ty, 0px)) rotate(calc(var(--base) + var(--rot, 0deg)));
		transition:
			transform 90ms linear,
			background 150ms ease;
	}
	.ws-card:hover {
		background: color-mix(in srgb, var(--color-accent) 12%, transparent);
	}
	.ws-card:nth-child(1) {
		--base: -0.4deg;
	}
	.ws-card:nth-child(2) {
		--base: 0.35deg;
	}
	.ws-card:nth-child(3) {
		--base: -0.3deg;
	}
	.ws-card:nth-child(4) {
		--base: 0.45deg;
	}

	.ws-label {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		line-height: 1.25;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-badge {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		line-height: 1.25;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--ws-accent, var(--color-status));
	}
	.ws-sub {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-note {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		line-height: 1.4;
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-ai {
		font-family: var(--font-mono);
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.08em;
		color: var(--color-status);
		vertical-align: super;
	}

	.ws-nav {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		padding: 4px;
		background: var(--color-ghost-grey);
		color: color-mix(in srgb, var(--color-black) 45%, transparent);
		outline: 1px solid transparent;
		cursor: pointer;
		transition:
			background 150ms ease,
			outline-color 150ms ease,
			color 150ms ease;
	}
	.ws-nav:hover {
		background: color-mix(in srgb, var(--color-black) 6%, var(--color-ghost-grey));
	}
	.ws-nav.is-sel {
		outline: 1px solid var(--color-status);
		background: color-mix(in srgb, var(--color-status) 12%, var(--color-ghost-grey));
		color: var(--color-black);
	}
	.ws-nav svg {
		display: block;
		width: 100%;
		height: auto;
	}

	.ws-ui {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		border: 1px solid var(--color-mid-grey);
		background: var(--color-white);
		padding: 3px 8px;
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
		cursor: pointer;
		transition:
			background 150ms ease,
			border-color 150ms ease,
			color 150ms ease;
	}
	.ws-ui:hover {
		border-color: color-mix(in srgb, var(--color-black) 30%, var(--color-mid-grey));
	}
	.ws-ui.is-sel {
		border-color: var(--color-status);
		background: color-mix(in srgb, var(--color-status) 12%, var(--color-white));
		color: var(--color-black);
	}
	.ws-stage {
		margin-top: 12px;
		border: 1px solid var(--color-mid-grey);
		background: var(--color-ghost-grey);
		padding: 10px;
	}
	.ws-stage svg {
		display: block;
		width: 100%;
		height: auto;
		color: color-mix(in srgb, var(--color-black) 45%, transparent);
	}

	.ws-status {
		border-top: 3px solid var(--color-status);
		background: color-mix(in srgb, var(--color-status) 8%, transparent);
		padding: 10px 12px;
		font-size: var(--text-body-10);
	}
	.ws-metric-v {
		font-size: var(--text-headline-10);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}
	.ws-metric-u {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}

	.ws-subcard {
		background: color-mix(in srgb, var(--color-accent) 10%, transparent);
		padding: 10px 12px;
	}
	.ws-tag {
		border: 1px solid var(--color-mid-grey);
		background: var(--color-white);
		padding: 2px 6px;
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
	}
	.ws-swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
	}
	.ws-code {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}

	.ws-preview {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}
	.ws-btn {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: var(--ws-accent, var(--color-status));
		color: var(--ws-on-accent, var(--color-black-deep));
		padding: 4px 8px;
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
	}
	.ws-btn-tag {
		border: 1px solid var(--ws-accent, var(--color-status));
		color: var(--ws-accent, var(--color-status));
		padding: 0 4px;
	}
	.ws-toggle {
		position: relative;
		width: 24px;
		height: 12px;
		border-radius: 999px;
		background: var(--ws-accent, var(--color-status));
	}
	.ws-toggle::after {
		content: '';
		position: absolute;
		top: 2px;
		right: 2px;
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: var(--color-white);
	}
	.ws-ai-tag {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}

	.ws-ladder {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.ws-ladder > span:not(.ws-sign) {
		border: 1px solid var(--color-mid-grey);
		padding: 1px 5px;
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-ladder > .is-stable {
		border-color: var(--ws-accent, var(--color-status));
		color: var(--ws-accent, var(--color-status));
	}
	.ws-sign {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: var(--ws-accent, var(--color-status));
	}

	.ws-gate {
		display: flex;
		align-items: center;
		gap: 8px;
		text-align: left;
	}
	.ws-gate-d {
		width: 10px;
		height: 10px;
		rotate: 45deg;
		background: var(--color-black);
		flex: none;
	}
	.ws-gate-q {
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-yes {
		background: var(--ws-accent, var(--color-status));
		color: var(--ws-on-accent, var(--color-black-deep));
		padding: 1px 6px;
		font-family: var(--font-mono);
		font-size: var(--text-caption-10);
		text-transform: uppercase;
	}

	.ws-step-card {
		padding: 10px 12px;
		background: color-mix(in srgb, var(--color-accent) 7%, transparent);
		opacity: 0.35;
		transform: translateY(var(--ty, 0px)) rotate(var(--rot, 0deg));
		transition:
			opacity 300ms ease,
			transform 90ms linear,
			background 150ms ease;
		transition-delay: calc(var(--sd, 0) * 140ms), 0s, 0s;
	}
	.ws-step-card.is-on {
		opacity: 1;
	}
	.ws-step-card:hover {
		background: color-mix(in srgb, var(--color-accent) 12%, transparent);
	}

	.ws-tok {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 2px 4px;
	}
	.ws-tok i {
		width: 12px;
		height: 12px;
		background: var(--sw);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-black) 20%, transparent);
	}
	.ws-tok.is-on {
		background: color-mix(in srgb, var(--sw) 12%, transparent);
	}
	.ws-tok.is-on .ws-code {
		color: var(--color-black);
	}
	.ws-tokval {
		margin-left: 4px;
	}

	.ws-conns {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.ws-conn {
		fill: none;
		stroke: var(--color-mid-grey);
		stroke-width: 1;
		stroke-dasharray: 2 4;
	}
	.ws-wire {
		fill: none;
		stroke: var(--color-mid-grey);
		stroke-width: 1;
		stroke-dasharray: 3 4;
	}
	.ws-back {
		fill: none;
		stroke: var(--ws-accent, var(--color-status));
		stroke-width: 1;
		stroke-dasharray: 2 4;
	}
	.ws-pulse {
		fill: none;
		stroke: var(--ws-accent, var(--color-status));
		stroke-width: 2;
		stroke-dasharray: 0.05 1;
		stroke-dashoffset: 1;
		animation: ws-travel 2.8s linear infinite;
	}
	@keyframes ws-travel {
		to {
			stroke-dashoffset: 0;
		}
	}

	.ws-arch {
		display: grid;
		grid-template-columns: 1fr;
		gap: 32px;
	}
	@media (min-width: 768px) {
		.ws-arch {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (min-width: 1280px) {
		.ws-arch {
			grid-template-columns: 0.9fr 1.1fr 1.1fr;
		}
	}
	.ws-arch__feed {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.ws-arch__block {
		padding: 12px;
		background: color-mix(in srgb, var(--color-accent) 10%, transparent);
	}
	.ws-arch__t {
		font-size: var(--text-body-10);
		font-weight: 600;
	}
	.ws-arch__s {
		font-size: var(--text-caption-10);
		color: color-mix(in srgb, var(--color-black) 55%, transparent);
	}
	.ws-arch__pane {
		padding: 16px;
		background: color-mix(in srgb, var(--color-accent) 7%, transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		.ws-pulse {
			display: none;
		}
		.ws-panel {
			transition: none;
		}
		.ws-captions {
			transition: none;
		}
		.ws-boards {
			transition: none;
		}
		.ws-lift {
			transform: none;
		}
		.ws-card,
		.ws-step-card {
			transform: none;
			transition: none;
		}
		.ws-step-card {
			opacity: 1;
		}
	}
</style>
