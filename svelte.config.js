import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
	extensions: ['.svelte', '.svx', '.md'],

	compilerOptions: {
		runes: true
	},

	preprocess: [vitePreprocess()],

	kit: {
		adapter: adapter(),
		inlineStyleThreshold: 65536
	}
};
