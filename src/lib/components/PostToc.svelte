<script lang="ts">
	import { lenisInstance } from '$lib/stores/lenis';

	interface TocSection {
		id: string;
		label: string;
		level: number;
	}

	let sections = $state<TocSection[]>([]);
	let activeId = $state('');

	function slugify(text: string): string {
		return text
			.toLowerCase()
			.trim()
			.replace(/[^\w\s-]/g, '')
			.replace(/\s+/g, '-');
	}

	$effect(() => {
		if (typeof document === 'undefined' || sections.length > 0) return;
		scan();
	});

	function scan() {
		const headings = document.querySelectorAll<HTMLElement>('.prose-log h2, .prose-log h3');
		if (headings.length === 0) return;
		sections = Array.from(headings).map((heading, i) => {
			if (!heading.id) heading.id = slugify(heading.textContent ?? '') || `section-${i}`;
			return {
				id: heading.id,
				label: (heading.textContent ?? '').trim(),
				level: heading.tagName === 'H3' ? 3 : 2
			};
		});
	}

	$effect(() => {
		if (sections.length === 0 || typeof window === 'undefined') return;

		let frame = 0;
		const update = () => {
			frame = 0;
			let current = '';
			for (const section of sections) {
				const heading = document.getElementById(section.id);
				if (!heading) continue;
				if (heading.getBoundingClientRect().top <= 128) current = section.id;
				else break;
			}
			activeId = current;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			if (frame) cancelAnimationFrame(frame);
		};
	});

	function onClick(event: MouseEvent, id: string) {
		event.preventDefault();
		const lenis = lenisInstance.current;
		if (lenis) lenis.scrollTo(`#${id}`, { duration: 1.2, offset: -100 });
		else document.getElementById(id)?.scrollIntoView();
	}
</script>

{#if sections.length > 0}
	<nav aria-label="Contents" class="flex flex-col gap-6">
		<p class="mb-6 font-mono text-caption-10 text-dark-grey uppercase">contents</p>
		<ul class="flex flex-col gap-6">
			{#each sections as section (section.id)}
				<li>
					<a
						href={'#' + section.id}
						onclick={(e) => onClick(e, section.id)}
						class="block font-mono text-caption-10 leading-snug transition-colors {activeId ===
						section.id
							? 'text-accent'
							: 'text-dark-grey hover:text-black'} {section.level === 3 ? 'pl-12' : ''}"
					>
						{section.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
