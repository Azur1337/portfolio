<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { gsap } from 'gsap';
	import '$lib/replica/replica-scoped.css';

	let rootEl: HTMLDivElement;
	let govEl: HTMLDivElement;
	let govWiresEl: SVGSVGElement;

	type Box = { x: number; y: number; w: number; h: number };
	let seq: HTMLElement[] = [];
	let gates: HTMLElement[] = [];
	let phases: HTMLElement[] = [];
	let flowOrder: HTMLElement[] = [];
	let at = 0;
	let tw: gsap.core.Tween | null = null;
	let wait: ReturnType<typeof setTimeout> | null = null;
	let hovering = false;
	let inView = false;
	let started = false;
	let reduce = false;
	let hoverable = false;
	const ran = new SvelteSet<string>();

	const lit = new SvelteSet<string>();

	function lightPhases(i: number) {
		phases.forEach((ph) => {
			const id = ph.dataset.bnPhase ?? '';
			const idxs = [...ph.querySelectorAll<HTMLElement>('.bn-step, [data-bn-gate]')]
				.map((k) => seq.indexOf(k))
				.filter((x) => x >= 0);
			const done = idxs.length > 0 && idxs.every((x) => x < i);
			if (done && !lit.has(id)) {
				lit.add(id);
				ph.classList.add('is-lit');
			} else if (!done && lit.has(id)) {
				lit.delete(id);
				ph.classList.remove('is-lit');
			}
		});
	}

	const posIn = (box: HTMLElement, el: HTMLElement) => {
		const b = box.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		const k = box.offsetWidth ? b.width / box.offsetWidth : 1;
		return { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k };
	};

	const box = (el: HTMLElement): Box => {
		if (!el.matches('[data-bn-gate]')) return posIn(govEl, el);
		const d = el.querySelector('.bn-gate__d') as HTMLElement;
		const r = posIn(govEl, d);
		const s = r.w * Math.SQRT2;
		return { x: r.x + r.w / 2 - s / 2, y: r.y + r.h / 2 - s / 2, w: s, h: s };
	};

	const signal = (type: string, x: number, y: number) =>
		rootEl.dispatchEvent(new CustomEvent(`bn:${type}`, { detail: { x, y } }));

	const rounded = (raw: [number, number][], r = 8): string => {
		const pts = raw.filter((p, i) => {
			if (i === 0 || i === raw.length - 1) return true;
			const [a, c] = [raw[i - 1], raw[i + 1]];
			return !((a[0] === p[0] && p[0] === c[0]) || (a[1] === p[1] && p[1] === c[1]));
		});
		return pts.reduce((d, p, i) => {
			if (i === 0) return `M${p[0]} ${p[1]}`;
			if (i === pts.length - 1) return `${d} L${p[0]} ${p[1]}`;
			const [px, py] = pts[i - 1];
			const [nx, ny] = pts[i + 1];
			const k1 = Math.min(r, Math.hypot(p[0] - px, p[1] - py) / 2);
			const k2 = Math.min(r, Math.hypot(nx - p[0], ny - p[1]) / 2);
			const ux = Math.sign(p[0] - px);
			const uy = Math.sign(p[1] - py);
			const vx = Math.sign(nx - p[0]);
			const vy = Math.sign(ny - p[1]);
			return `${d} L${p[0] - ux * k1} ${p[1] - uy * k1} Q${p[0]} ${p[1]} ${p[0] + vx * k2} ${p[1] + vy * k2}`;
		}, '');
	};

	const R0 = (v: number) => Math.round(v * 2) / 2;

	const fwd = (A: Box, B: Box): string => {
		if (B.x >= A.x + A.w - 2) {
			const ax = A.x + A.w;
			const ay = A.y + A.h / 2;
			const bx = B.x;
			const by = B.y + B.h / 2;
			const mx = R0((ax + bx) / 2);
			return rounded(
				[
					[ax, ay],
					[mx, ay],
					[mx, by],
					[bx, by]
				].map((p) => p.map(R0) as [number, number])
			);
		}
		const sx = A.x + A.w / 2;
		const sy = A.y + A.h;
		const ey = B.y;
		const my = ey - sy > 40 ? ey - 9 : (sy + ey) / 2;
		const ex = sx > B.x + 6 && sx < B.x + B.w - 6 ? sx : B.x + B.w / 2;
		return rounded(
			[
				[sx, sy],
				[sx, my],
				[ex, my],
				[ex, ey]
			].map((p) => p.map(R0) as [number, number])
		);
	};

	const isNo = (g: HTMLElement) => g.getAttribute('aria-pressed') === 'false';
	const backIdx = (g: HTMLElement) =>
		seq.indexOf(govEl.querySelector(`[data-bn-phase="${g.dataset.back}"] .bn-step`) as HTMLElement);

	const back = (g: HTMLElement, lane: number): string => {
		const G = box(g);
		const T = posIn(govEl, seq[backIdx(g)]);
		const gutter = Math.max(T.x - 16 + lane * 6, lane * 3 + 1);
		const ty = T.y + T.h / 2;
		if (window.innerWidth < 1100 || g.closest('.bn-phase')) {
			return rounded(
				[
					[G.x, G.y + G.h / 2],
					[gutter, G.y + G.h / 2],
					[gutter, ty],
					[T.x, ty]
				].map((p) => p.map(R0) as [number, number])
			);
		}
		const top = 10 + lane * 6;
		return rounded(
			[
				[G.x + G.w / 2, G.y],
				[G.x + G.w / 2, top],
				[gutter, top],
				[gutter, ty],
				[T.x, ty]
			].map((p) => p.map(R0) as [number, number])
		);
	};

	function drawGov() {
		if (!govEl || !govWiresEl || !govEl.offsetWidth) return;
		govWiresEl.setAttribute('viewBox', `0 0 ${govEl.offsetWidth} ${govEl.offsetHeight}`);
		const R = seq.map(box);
		const stop = seq.findIndex((el) => el.matches('[data-bn-gate]') && isNo(el));
		const last = stop === -1 ? seq.length - 1 : stop;
		let d = '';
		for (let i = 0; i < last; i++)
			d += `<path class="w-fwd${ran.has(`${i}`) ? ' is-run' : ''}" data-e="${i}" d="${fwd(R[i], R[i + 1])}"/>`;
		gates
			.filter(isNo)
			.reverse()
			.forEach((g, lane) => {
				d += `<path class="w-back" data-e="b${seq.indexOf(g)}" d="${back(g, lane)}"/>`;
			});
		const g = govWiresEl.querySelector('g');
		const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
		tmp.innerHTML = d;
		if (
			g &&
			g.children.length === tmp.children.length &&
			[...tmp.children].every(
				(p, k) => p.getAttribute('data-e') === g.children[k].getAttribute('data-e')
			)
		) {
			[...tmp.children].forEach((p, k) => {
				const q = g.children[k];
				if (q.getAttribute('d') !== p.getAttribute('d'))
					q.setAttribute('d', p.getAttribute('d') ?? '');
				q.setAttribute('class', p.getAttribute('class') ?? '');
			});
		} else {
			// eslint-disable-next-line svelte/no-dom-manipulating
			govWiresEl.innerHTML = `<g>${d}</g><path class="w-trail" data-trail/><circle class="w-halo" r="11" data-halo/><circle class="w-dot" r="4" data-dot/>`;
		}
		if (!tw) placeDot(at);
	}

	const dotAt = (x: number, y: number) => {
		for (const c of govWiresEl.querySelectorAll('[data-dot], [data-halo]')) {
			c.setAttribute('cx', String(x));
			c.setAttribute('cy', String(y));
		}
		const r = govEl.getBoundingClientRect();
		const vb = govEl.offsetWidth ? r.width / govEl.offsetWidth : 1;
		signal('signal', r.left + x * vb, r.top + y * vb);
	};

	const placeDot = (i: number) => {
		const R = box(seq[i]);
		dotAt(seq[i].matches('[data-bn-gate]') ? R.x + R.w / 2 : R.x, R.y + R.h / 2);
	};

	function govState() {
		const firstNo = gates.find(isNo);
		phases.forEach((p) => p.classList.remove('is-blocked', 'is-target'));
		if (firstNo) {
			const idx = flowOrder.indexOf((firstNo.closest('.bn-phase') || firstNo) as HTMLElement);
			flowOrder
				.slice(idx + 1)
				.forEach((el) => el.classList?.contains('bn-phase') && el.classList.add('is-blocked'));
			govEl.querySelector(`[data-bn-phase="${firstNo.dataset.back}"]`)?.classList.add('is-target');
		}
		drawGov();
	}

	function arrive(i: number, { user = false, travelled = false } = {}) {
		at = i;
		seq.forEach((el, k) => {
			el.classList.toggle('is-current', k === i);
			el.classList.toggle('is-done', k < i);
		});
		lightPhases(i);
		const el = seq[i];
		if (!travelled) placeDot(i);
		const R = ((el.querySelector('.bn-gate__d') || el) as HTMLElement).getBoundingClientRect();
		signal(
			el.matches('[data-bn-gate]') ? 'ripple' : 'arrive',
			R.left + R.width / 2,
			R.top + R.height / 2
		);
		if (!reduce)
			gsap.fromTo(
				el,
				{ scale: 0.96 },
				{ scale: 1, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform' }
			);
		schedule(user ? 3200 : el.matches('[data-bn-gate]') ? 1500 : 1000);
	}

	const halt = () => {
		tw?.kill();
		tw = null;
		clearTimeout(wait ?? undefined);
		govWiresEl.querySelector('[data-trail]')?.removeAttribute('d');
	};

	function schedule(ms: number) {
		clearTimeout(wait ?? undefined);
		if (!reduce) wait = setTimeout(advance, ms);
	}

	function advance() {
		if (hovering || !inView || document.hidden) return schedule(500);
		const el = seq[at];
		if (at === seq.length - 1) return ship();
		let to = at + 1;
		let key = `${at}`;
		if (el.matches('[data-bn-gate]') && isNo(el)) {
			to = backIdx(el);
			key = `b${at}`;
			[...ran].forEach((k) => {
				if (!k.startsWith('b') && +k >= to) ran.delete(k);
			});
		}
		travel(key, to);
	}

	function travel(key: string, to: number) {
		const edge = govWiresEl.querySelector<SVGPathElement>(`[data-e="${key}"]`);
		const trail = govWiresEl.querySelector<SVGPathElement>('[data-trail]');
		const dot = govWiresEl.querySelector<SVGCircleElement>('[data-dot]');
		const halo = govWiresEl.querySelector<SVGCircleElement>('[data-halo]');
		if (!edge || !trail) return arrive(to);
		trail.setAttribute('d', edge.getAttribute('d') ?? '');
		trail.classList.toggle('is-back', key.startsWith('b'));
		const L = trail.getTotalLength() || 1;
		trail.style.strokeDasharray = `${L} ${L}`;
		trail.style.strokeDashoffset = String(L);
		trail.style.opacity = '0';
		if (dot) dot.style.opacity = '0';
		if (halo) halo.style.opacity = '0';
		const o = { t: 0 };
		tw = gsap.to(o, {
			t: 1,
			duration: Math.max(0.5, L / 220),
			ease: 'power2.inOut',
			onUpdate: () => {
				const p = trail.getPointAtLength(o.t * L);
				dotAt(p.x, p.y);
				trail.style.strokeDashoffset = String(L * (1 - o.t));
				const op = String(Math.min(1, o.t * 5));
				trail.style.opacity = op;
				if (dot) dot.style.opacity = op;
				if (halo) halo.style.opacity = op;
			},
			onComplete: () => {
				tw = null;
				if (!key.startsWith('b')) ran.add(key);
				edge.classList.add('is-run');
				const fade = { o: 1 };
				gsap.to(fade, {
					o: 0,
					duration: 0.22,
					ease: 'power1.out',
					onUpdate: () => {
						trail.style.opacity = String(fade.o);
						if (dot) dot.style.opacity = String(fade.o);
						if (halo) halo.style.opacity = String(fade.o);
					},
					onComplete: () => {
						trail.removeAttribute('d');
					}
				});
				arrive(to, { travelled: true });
			}
		});
	}

	function ship() {
		seq.forEach((e) => {
			e.classList.remove('is-current');
			e.classList.add('is-done');
		});
		govEl.classList.add('is-shipped');
		const R = seq[at].getBoundingClientRect();
		signal('ripple', R.left + R.width / 2, R.top + R.height / 2);
		clearTimeout(wait ?? undefined);
		wait = setTimeout(() => {
			govEl.classList.remove('is-shipped');
			ran.clear();
			drawGov();
			arrive(0);
		}, 2600);
	}

	function startGov() {
		if (!tw) {
			halt();
			arrive(at);
		}
	}

	function onGateClick(g: HTMLElement) {
		const yes = isNo(g);
		g.setAttribute('aria-pressed', String(yes));
		(g.querySelector('[data-bn-gate-answer]') as HTMLElement).textContent = yes ? 'Yes' : 'No';
		const moving = !!tw;
		halt();
		govState();
		const R = (g.querySelector('.bn-gate__d') as HTMLElement).getBoundingClientRect();
		signal('ripple', R.left + R.width / 2, R.top + R.height / 2);
		if (moving) schedule(200);
		else schedule(seq[at] === g ? 900 : 1600);
	}

	onMount(() => {
		reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
		gates = [...govEl.querySelectorAll<HTMLElement>('[data-bn-gate]')];
		phases = [...govEl.querySelectorAll<HTMLElement>('[data-bn-phase]')];
		seq = [...govEl.querySelectorAll<HTMLElement>('.bn-step, [data-bn-gate]')];
		flowOrder = [
			...govEl.querySelectorAll<HTMLElement>('[data-bn-phase], :scope > [data-bn-gate]')
		];

		seq.forEach((el, k) => {
			const enter = () => {
				hovering = true;
				el.classList.add('is-peek');
			};
			const leave = () => {
				hovering = false;
				el.classList.remove('is-peek');
			};
			if (hoverable) el.addEventListener('pointerenter', enter);
			if (hoverable) el.addEventListener('pointerleave', leave);
			el.addEventListener('focus', enter);
			el.addEventListener('blur', leave);
			if (el.matches('.bn-step'))
				el.addEventListener('click', () => {
					halt();
					ran.clear();
					for (let i = 0; i < k; i++) ran.add(`${i}`);
					drawGov();
					hovering = false;
					arrive(k, { user: true });
				});
		});
		gates.forEach((g) => g.addEventListener('click', () => onGateClick(g)));

		const io = new IntersectionObserver(
			(entries) => {
				inView = entries.some((e) => e.isIntersecting);
				if (inView && !started) {
					started = true;
					drawGov();
					startGov();
				}
			},
			{ threshold: 0.15 }
		);
		io.observe(govEl);

		const ro = new ResizeObserver(() => drawGov());
		ro.observe(govEl);

		drawGov();

		return () => {
			halt();
			io.disconnect();
			ro.disconnect();
		};
	});
</script>

<div class="replica-root" data-theme="light" bind:this={rootEl}>
	<div class="ws-hero">
		<section class="ws-hero ws-board is-embedded" data-ws aria-label="Workspace">
			<div class="bn wrap" data-no-warp>
				<div class="bn__boards" data-bn>
					<div
						class="bn-board bn-board--workspace is-active"
						id="bn-workspace"
						data-bn-board="workspace"
					>
						<div class="bn-notes">
							<p class="bn-say bn-say--a visually-hidden">
								AI agents (Claude, n8n) do the repeat work in every phase. Every gate is a human
								decision.
							</p>
							<p class="bn-say bn-say--b visually-hidden">
								Labs → Preview → Stable. Engineering always knows what is ready to build.
							</p>
						</div>
						<div class="bn-gov" data-bn-gov data-bn-piece bind:this={govEl}>
							<svg class="bn-gov__wires" data-bn-gov-wires aria-hidden="true" bind:this={govWiresEl}
							></svg>
							<div class="bn-phase bn-phase--empathise" data-bn-phase="empathise">
								<p class="bn-phase__band"><span>Unpack and assume</span><b>Empathise</b></p>
								<button
									type="button"
									class="bn-step"
									data-bn-step="empathise-0"
									data-phase="Empathise"
									><b>Map cause and effect</b><em
										>Who are we designing for, and what do they need?</em
									></button
								>
								<button
									type="button"
									class="bn-step"
									data-bn-step="empathise-1"
									data-phase="Empathise"
									><b>Stakeholder outcomes</b><em>Needs, goals, constraints, success criteria</em
									></button
								>
							</div>
							<div class="bn-phase bn-phase--define" data-bn-phase="define">
								<p class="bn-phase__band"><span>Feedback session</span><b>Define</b></p>
								<button type="button" class="bn-step" data-bn-step="define-0" data-phase="Define"
									><b>Find the leverage point <b class="bn-chip-ai">AI</b></b><em
										>AI clusters the findings, I spot the opportunity</em
									></button
								>
								<button type="button" class="bn-step" data-bn-step="define-1" data-phase="Define"
									><b>Observe and reflect</b><em>Validate the concept of operations</em></button
								>
							</div>
							<button
								type="button"
								class="bn-gate"
								data-bn-gate="g1"
								data-back="empathise"
								aria-pressed="true"
								aria-label="Requirements meeting expectations? Toggle yes or no"
								><span class="bn-gate__d" aria-hidden="true"></span><span class="bn-gate__q"
									>Requirements meeting expectations?</span
								><span class="bn-gate__a" data-bn-gate-answer>Yes</span></button
							>
							<div class="bn-phase bn-phase--ideate" data-bn-phase="ideate">
								<p class="bn-phase__band"><span>Solution</span><b>Ideate and prototype</b></p>
								<button
									type="button"
									class="bn-step"
									data-bn-step="ideate-0"
									data-phase="Ideate and prototype"
									><b>Make I° round <b class="bn-chip-ai">AI</b></b><em
										>AI drafts flows and architecture, I shape the interactions</em
									></button
								>
								<button
									type="button"
									class="bn-gate"
									data-bn-gate="g2"
									data-back="ideate"
									aria-pressed="true"
									aria-label="Shaping the milestone? Toggle yes or no"
									><span class="bn-gate__d" aria-hidden="true"></span><span class="bn-gate__q"
										>Shaping the milestone?</span
									><span class="bn-gate__a" data-bn-gate-answer>Yes</span></button
								>
								<button
									type="button"
									class="bn-step"
									data-bn-step="ideate-1"
									data-phase="Ideate and prototype"
									><b>Make II° round</b><em>Develop, demo, evaluate, iterate</em></button
								>
							</div>
							<button
								type="button"
								class="bn-gate"
								data-bn-gate="g3"
								data-back="empathise"
								aria-pressed="true"
								aria-label="Design looking alright? Toggle yes or no"
								><span class="bn-gate__d" aria-hidden="true"></span><span class="bn-gate__q"
									>Design looking alright?</span
								><span class="bn-gate__a" data-bn-gate-answer>Yes</span></button
							>
							<div class="bn-phase bn-phase--test" data-bn-phase="test">
								<p class="bn-phase__band"><span>Testing and data</span><b>Test</b></p>
								<button type="button" class="bn-step" data-bn-step="test-0" data-phase="Test"
									><b>QA <b class="bn-chip-ai">AI</b></b><em
										>AI checks accessibility and the system, I check the UX</em
									></button
								>
								<button type="button" class="bn-step" data-bn-step="test-1" data-phase="Test"
									><b>Measure success <b class="bn-chip-ai">AI</b></b><em
										>AI digests the data, I read the KPIs</em
									></button
								>
								<p class="bn-ailine">
									<b class="bn-chip-ai">AI</b> week-digest (n8n): the week, summed up for the team
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	</div>
</div>

<style>
	:global(.replica-root .bn-board--workspace .bn-gov__wires) {
		z-index: 2;
	}
	:global(.replica-root .bn-gov) {
		padding-left: 26px;
	}
	:global(.replica-root .ws-hero .bn-gov) {
		--bn-accent: var(--ws-primary);
		--bn-lime: var(--ws-primary);
		--bn-on-acc: var(--ws-on-accent);
	}
	:global(.bn-board--workspace .bn-gate__d) {
		position: relative;
	}
	:global(.bn-board--workspace .bn-gate__d::before),
	:global(.bn-board--workspace .bn-gate__d::after) {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 42px;
		height: 3px;
		margin: -1.5px 0 0 -21px;
		background: var(--gate);
		pointer-events: none;
		transition: transform 320ms var(--ease-out);
	}
	:global(.bn-board--workspace .bn-gate__d::before) {
		transform: rotate(0deg) scale(0);
	}
	:global(.bn-board--workspace .bn-gate__d::after) {
		transform: rotate(90deg) scale(0);
	}
	:global(.bn-board--workspace .bn-gate[aria-pressed='false'] .bn-gate__d) {
		background: transparent;
	}
	:global(.bn-board--workspace .bn-gate[aria-pressed='false'] .bn-gate__d::before) {
		transform: rotate(0deg) scale(1);
	}
	:global(.bn-board--workspace .bn-gate[aria-pressed='false'] .bn-gate__d::after) {
		transform: rotate(90deg) scale(1);
	}
	.bn-phase.is-lit {
		animation: bn-card-ping 0.9s var(--ease-out);
	}
	@keyframes bn-card-ping {
		0% {
			box-shadow: 0 0 0 0 color-mix(in srgb, var(--bn-accent) 60%, transparent);
		}
		100% {
			box-shadow: 0 0 0 14px color-mix(in srgb, var(--bn-accent) 0%, transparent);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bn-phase.is-lit {
			animation: none;
		}
	}
</style>
