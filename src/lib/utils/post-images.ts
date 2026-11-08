import { openLightbox } from '$lib/stores/lightbox.svelte';

/**
 * Wraps every post image in a figure, promotes its alt text to a visible
 * figcaption, and makes it open the lightbox (click or Enter/Space).
 */
export function postImages(node: HTMLElement) {
	for (const img of Array.from(node.querySelectorAll<HTMLImageElement>('img'))) {
		if (img.closest('figure')) continue;

		const figure = document.createElement('figure');
		img.replaceWith(figure);
		figure.appendChild(img);

		const caption = img.alt.trim();
		if (caption) {
			const figcaption = document.createElement('figcaption');
			figcaption.textContent = caption;
			figure.appendChild(figcaption);
		}

		img.tabIndex = 0;
		img.setAttribute('role', 'button');
		img.setAttribute('aria-label', caption ? `Open image: ${caption}` : 'Open image');

		const open = () => openLightbox(img.currentSrc || img.src, caption, img);
		img.addEventListener('click', open);
		img.addEventListener('keydown', (event) => {
			const key = event as KeyboardEvent;
			if (key.key === 'Enter' || key.key === ' ') {
				key.preventDefault();
				open();
			}
		});
	}
}
