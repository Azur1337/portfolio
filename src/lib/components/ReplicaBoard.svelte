<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { gsap } from 'gsap';
	import BoardCta from '$lib/components/ui/BoardCta.svelte';
	import '$lib/replica/replica-scoped.css';

	let { onAccent }: { onAccent?: (hex: string) => void } = $props();

	let rootEl: HTMLDivElement;
	let archEl: HTMLElement;
	let wiresEl: SVGSVGElement;

	const tokens = [
		{ name: 'Orange', hex: '#ff9100' },
		{ name: 'Indigo', hex: '#3A00F8' },
		{ name: 'Blue', hex: '#1d4ed8' },
		{ name: 'Rose', hex: '#be123c' },
		{ name: 'Violet', hex: '#7c3aed' },
		{ name: 'Emerald', hex: '#047857' },
		{ name: 'Teal', hex: '#0f766e' },
		{ name: 'Purple', hex: '#9333ea' },
		{ name: 'Cyan', hex: '#0e7490' },
		{ name: 'Copper', hex: '#ae8963' }
	];
	let accent = $state(tokens[0].hex);
	let selected = $state(0);
	let reduce = false;
	let powerOn = $state(true);
	const tagCycle = ['Stable', 'Preview', 'Labs'];
	let tagIdx = $state(0);
	let aiFlash = $state(false);
	let aiTimer: ReturnType<typeof setTimeout> | undefined;

	const tagLabel = $derived(tagCycle[tagIdx]);

	function cycleTag() {
		tagIdx = (tagIdx + 1) % tagCycle.length;
	}

	function togglePower() {
		powerOn = !powerOn;
	}

	function flashAi() {
		aiFlash = true;
		if (aiTimer) clearTimeout(aiTimer);
		aiTimer = setTimeout(() => {
			aiFlash = false;
		}, 340);
	}

	onDestroy(() => {
		if (aiTimer) clearTimeout(aiTimer);
	});

	const posIn = (box: HTMLElement, el: HTMLElement) => {
		const b = box.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		const k = box.offsetWidth ? b.width / box.offsetWidth : 1;
		return { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k };
	};

	function drawArch() {
		if (!archEl || !wiresEl) return;
		if (!archEl.offsetWidth || window.innerWidth < 1100) {
			// eslint-disable-next-line svelte/no-dom-manipulating
			wiresEl.innerHTML = '';
			return;
		}
		wiresEl.setAttribute('viewBox', `0 0 ${archEl.offsetWidth} ${archEl.offsetHeight}`);
		const anode = (n: string) => archEl.querySelector(`[data-bn-node="${n}"]`) as HTMLElement;
		const B = posIn(archEl, anode('brand'));
		const L = posIn(archEl, anode('lang'));
		const C = posIn(archEl, anode('core'));
		const Lo = posIn(archEl, anode('local'));
		const bx = B.x + B.w + 14;
		const brace = `M${B.x + B.w} ${B.y + B.h / 2} H${bx} M${L.x + L.w} ${L.y + L.h / 2} H${bx} M${bx} ${B.y + B.h / 2} V${L.y + L.h / 2} M${bx} ${(B.y + L.y + L.h) / 2} H${C.x}`;
		const ext = `M${C.x + C.w} ${C.y + 40} C ${(C.x + C.w + Lo.x) / 2} ${C.y + 40}, ${(C.x + C.w + Lo.x) / 2} ${Lo.y + 40}, ${Lo.x} ${Lo.y + 40}`;
		// eslint-disable-next-line svelte/no-dom-manipulating
		wiresEl.innerHTML = `<path d="${brace}"/><path d="${ext}" data-ext/>`;
	}

	function applyColor(hex: string) {
		accent = hex;
		onAccent?.(hex);
		rootEl.style.setProperty('--bn-accent', hex);
		const r = parseInt(hex.slice(1, 3), 16);
		const g = parseInt(hex.slice(3, 5), 16);
		const b = parseInt(hex.slice(5, 7), 16);
		const darkOn = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
		const onAcc = darkOn ? '#232323' : '#f1eee7';
		rootEl.style.setProperty('--bn-on-acc', onAcc);
		rootEl.style.setProperty('--interactive', hex);
		rootEl.style.setProperty('--on-accent', onAcc);
		rootEl.style.setProperty('--accent-soft', `color-mix(in srgb, ${hex} 18%, transparent)`);
	}

	function pulseParts() {
		const parts = [...rootEl.querySelectorAll<HTMLElement>('.bn-part, .board-cta')];
		parts.forEach((p, k) =>
			setTimeout(() => {
				p.classList.remove('is-pulse');
				void p.offsetWidth;
				p.classList.add('is-pulse');
			}, k * 60)
		);
	}

	function spawnDot(hex: string) {
		const p = wiresEl?.querySelector('[data-ext]') as SVGPathElement | null;
		if (!p || reduce) {
			applyColor(hex);
			pulseParts();
			return;
		}
		const len = p.getTotalLength();
		const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
		dot.setAttribute('r', '4');
		dot.setAttribute('fill', hex);
		// eslint-disable-next-line svelte/no-dom-manipulating
		wiresEl.appendChild(dot);
		const o = { t: 0 };
		gsap.to(o, {
			t: 1,
			duration: 0.7,
			ease: 'power2.inOut',
			onUpdate: () => {
				const pt = p.getPointAtLength(o.t * len);
				dot.setAttribute('cx', String(pt.x));
				dot.setAttribute('cy', String(pt.y));
			},
			onComplete: () => {
				dot.remove();
				applyColor(hex);
				pulseParts();
				const local = archEl?.querySelector('[data-bn-node="local"]') as HTMLElement | null;
				if (local) {
					local.classList.remove('is-recv');
					void local.offsetWidth;
					local.classList.add('is-recv');
				}
			}
		});
	}

	function applyToken(i: number, { user = false, pulse = true } = {}) {
		const hex = tokens[i].hex;
		selected = i;
		if (user && pulse && !reduce) {
			spawnDot(hex);
		} else {
			applyColor(hex);
		}
	}
	function onTokKeydown(e: KeyboardEvent) {
		const items = [...rootEl.querySelectorAll<HTMLElement>('[data-bn-token]')];
		const cur = items.findIndex((el) => el.getAttribute('aria-checked') === 'true');
		let n: number | null = null;
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (cur + 1) % items.length;
		if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (cur - 1 + items.length) % items.length;
		if (e.key === 'Home') n = 0;
		if (e.key === 'End') n = items.length - 1;
		if (n === null) return;
		e.preventDefault();
		applyToken(n, { user: true });
		items[n]?.focus();
	}

	onMount(() => {
		reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		applyToken(0, { user: false, pulse: false });
		drawArch();
		const ro = new ResizeObserver(() => drawArch());
		if (archEl) ro.observe(archEl);
		return () => ro.disconnect();
	});
</script>

<div class="replica-root" data-theme="light" bind:this={rootEl}>
	<div class="ws-hero">
		<section class="ws-hero ws-board is-embedded" data-ws aria-label="Workspace">
			<div class="bn wrap" data-no-warp>
				<div class="bn__boards" data-bn>
					<div class="bn-board is-active" id="bn-system" data-bn-board="system">
						<div class="bn-lower">
							<p class="bn-say bn-say--a visually-hidden">
								AI makes it fast. The system and judgment make it right, and make it scale.
							</p>
							<div class="bn-mini" data-bn-piece>
								<span class="bn-mini__n">Token</span><i></i><span class="bn-mini__n">Component</span
								><i></i><span class="bn-mini__n">Page</span>
							</div>
							<p class="bn-say bn-say--b visually-hidden">
								One token moves and it lands in every Core and Local component.
							</p>
						</div>
						<div class="bn-arch" data-bn-arch bind:this={archEl}>
							<svg class="bn-arch__wires" data-bn-arch-wires aria-hidden="true" bind:this={wiresEl}
							></svg>
							<div class="bn-arch__root" data-bn-piece>
								<p class="bn-arch__sub">
									The digital implementation of the brand’s design language.
								</p>
								<div class="bn-arch__block" data-bn-node="brand">
									<b>Brand design</b><em>The brand, made digital</em>
								</div>
								<div class="bn-arch__block" data-bn-node="lang">
									<b>Design language</b><em>How to build branded experiences</em>
								</div>
								<p class="bn-ailine">
									<b class="bn-chip-ai">AI</b> drafts the component docs · I review
								</p>
							</div>
							<article class="bn-pane bn-arch__core" data-bn-piece data-bn-node="core">
								<span class="bn-k">Core system <em>base for every situation</em></span>
								<p class="bn-arch__surf">
									<span>Web</span><span>Mobile</span><span>Conversational UX</span><span
										>Gesture AR/VR</span
									>
								</p>
								<ul class="bn-arch__list">
									<li>Look and feel</li>
									<li>Controls and floor-plans</li>
									<li>Common functions</li>
									<li>Guidelines and UI kits</li>
								</ul>
								<div
									class="bn-tokens bn-tokens--row"
									role="radiogroup"
									aria-label="Core colour token"
									onkeydown={onTokKeydown}
								>
									{#each tokens as tok, i (tok.hex)}
										<button
											type="button"
											role="radio"
											class="bn-tok"
											aria-checked={selected === i}
											tabindex={accent === tok.hex ? 0 : -1}
											data-bn-token={tok.hex}
											style="--sw: {tok.hex}"
											aria-label={tok.name}
											onclick={() => applyToken(i, { user: true })}
										>
											<i aria-hidden="true"></i>
										</button>
									{/each}
									<code class="bn-tok__val">$interactive <b>{accent}</b></code>
								</div>
								<p class="bn-tok-hint">Click a swatch to recolor the board</p>
								<p class="bn-ailine">
									<b class="bn-chip-ai">AI</b> token-sync: a Figma change opens a PR, with a changelog
									for every team
								</p>
							</article>
							<article class="bn-pane bn-arch__local" data-bn-piece data-bn-node="local">
								<span class="bn-k">Local systems <em>extend the core</em></span>
								<p class="bn-arch__surf">
									<span>Websites</span><span>Apps</span><span>WebApps</span><span>Cloud</span>
								</p>
								<ul class="bn-arch__list">
									<li>Accessibility</li>
									<li>Customisations</li>
									<li>Web components</li>
									<li>iOS / Android support</li>
								</ul>
								<div class="bn-parts">
									<span class="bn-parts__cta">
										<BoardCta first="VIEW" second="MY CV" />
									</span>
									<button
										type="button"
										class="bn-part bn-part--tag"
										data-tag-state={tagLabel}
										onclick={cycleTag}
									>
										{tagLabel}
									</button>
									<button
										type="button"
										role="switch"
										aria-checked={powerOn}
										aria-label="Local systems power"
										class="bn-part bn-part--toggle"
										onclick={togglePower}
									>
										<i></i>
									</button>
									<button
										type="button"
										class="bn-part bn-part--ai{aiFlash ? ' is-flash' : ''}"
										onclick={flashAi}
									>
										<b>AI</b> label
									</button>
								</div>
								<p class="bn-ailine">
									<b class="bn-chip-ai">AI</b> drift-check: code that drifts from Figma is flagged
								</p>
								<p class="bn-life">
									<span>Labs</span><span>Preview</span><span class="is-on">Stable</span>
									<span class="bn-decide"><i aria-hidden="true">◆</i> a person signs Stable</span>
								</p>
							</article>
						</div>
					</div>
				</div>
			</div>
		</section>
	</div>
</div>

<style>
	.bn-tok-hint {
		margin-top: 2px;
		font-family: var(--bn-mono, ui-monospace, monospace);
		font-size: calc(10px * var(--tz, 1));
		letter-spacing: 0.04em;
		color: var(--bn-mute);
	}
	.bn-tok:hover i {
		outline: 1px dashed color-mix(in srgb, var(--ink) 40%, transparent);
		outline-offset: 2px;
	}
	:global(.replica-root .bn-parts) {
		grid-template-columns: auto 1fr;
	}
	.bn-parts__cta {
		justify-self: start;
	}
	.bn-part--tag {
		cursor: pointer;
	}
	.bn-part--tag[data-tag-state='Preview'] {
		box-shadow: none;
		outline: 1px dashed var(--bn-accent);
		outline-offset: 2px;
	}
	.bn-part--tag[data-tag-state='Labs'] {
		box-shadow: inset 0 0 0 1px var(--bn-line);
		color: var(--bn-mute);
	}
	.bn-part--toggle {
		cursor: pointer;
	}
	.bn-part--toggle i::after {
		transition: transform 250ms ease;
	}
	.bn-part--toggle[aria-checked='false'] i {
		background: var(--bn-mute);
	}
	.bn-part--toggle[aria-checked='false'] i::after {
		transform: translateX(-14px);
	}
	:global(.board-cta.is-pulse .board-cta__seg) {
		animation: cta-seg-ping 600ms ease;
	}
	.bn-part--ai {
		cursor: pointer;
		justify-self: center;
	}
	.bn-part--ai.is-flash b {
		animation: bn-ai-flash 320ms ease;
	}
	@keyframes bn-ai-flash {
		40% {
			filter: brightness(1.6);
			scale: 1.18;
		}
	}
	.bn-part--tag:hover {
		background: color-mix(in srgb, var(--bn-accent) 12%, transparent);
	}
	.bn-part--toggle:hover i {
		scale: 1.08;
	}
	.bn-part--ai:hover b {
		filter: brightness(1.15);
	}
</style>
