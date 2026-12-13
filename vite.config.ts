import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { highlightCode } from './src/lib/utils/mdsvex-shiki.ts';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		...mdsvex({
			extensions: ['.svx', '.md'],
			highlight: (code, info) => (info.inline ? null : highlightCode(code, info.lang || 'text'))
		}),
		tailwindcss(),
		sveltekit()
	],
	server: {
		fs: {
			allow: ['..']
		}
	}
});
