export const lightbox = $state({
	open: false,
	src: '',
	caption: ''
});

let returnFocus: HTMLElement | null = null;

export function openLightbox(src: string, caption: string, trigger: HTMLElement) {
	returnFocus = trigger;
	lightbox.src = src;
	lightbox.caption = caption;
	lightbox.open = true;
}

export function closeLightbox() {
	lightbox.open = false;
	const focus = returnFocus;
	returnFocus = null;
	focus?.focus();
}
