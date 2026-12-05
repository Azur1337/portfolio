import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { highlightCode } from './src/lib/utils/mdsvex-shiki.ts';

/**
 * mdsvex 0.12.8 still emits the frontmatter `metadata` export as
 * `<script context="module">`, which Svelte 5 deprecates (warning: use the
 * `module` attribute). Wrap mdsvex and rewrite that one attribute in its
 * output, so we don't have to patch the dependency.
 *
 * Svelte 5 preprocessors expose `markup`/`script`/`style` (not a single
 * legacy `preprocess`), so we delegate to `inner.markup` — where the markdown
 * -> Svelte conversion (and the frontmatter script) happens — and leave the
 * other hooks untouched.
 */
function mdsvexSvelte5(options) {
	const inner = mdsvex(options);
	return {
		name: 'mdsvex-svelte5',
		markup: async (args) => {
			const result = await inner.markup(args);
			if (result && typeof result.code === 'string') {
				result.code = result.code.replace('<script context="module">', '<script module>');
			}
			return result;
		},
		...(inner.script ? { script: (args) => inner.script(args) } : {}),
		...(inner.style ? { style: (args) => inner.style(args) } : {})
	};
}

export default {
	extensions: ['.svelte', '.svx', '.md'],

	compilerOptions: {
		runes: true
	},

	preprocess: [
		vitePreprocess(),
		mdsvexSvelte5({
			extensions: ['.svx', '.md'],
			highlight: {
				highlighter: async (code, lang = 'text') => {
					const html = await highlightCode(code, lang);
					return `{@html \`${html}\`}`;
				}
			}
		})
	],

	kit: {
		adapter: adapter(),
		inlineStyleThreshold: 65536
	}
};
