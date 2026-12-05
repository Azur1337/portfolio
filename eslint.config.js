import prettier from 'eslint-config-prettier';
import path from 'node:path';
import fs from 'node:fs';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

// Ratchet baseline: per-file allowed prose-comment counts. Only shrinks over
// time (scripts/comment-baseline.mjs refuses increases), so new prose comments
// fail lint while existing ones are grandfathered until deleted.
const baselinePath = path.resolve(import.meta.dirname, '.comment-baseline.json');
const commentBaseline = fs.existsSync(baselinePath)
	? JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
	: {};

const DIRECTIVE =
	/^(eslint-disable|svelte-ignore|prettier-ignore|@ts-|@vitest-environment|@type|!\s)/;

const noProseComments = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Prose comments are banned. Record decisions in docs/adr instead; see .agents/skills/delete-comment.'
		}
	},
	create(context) {
		const comments = context.sourceCode
			.getAllComments()
			.filter((c) => !DIRECTIVE.test(c.value.trim().replace(/^[/*\s]+/, '')));
		const rel = path.relative(process.cwd(), context.filename);
		const allowed = commentBaseline[rel] ?? 0;
		if (comments.length <= allowed) return {};
		const first = comments[allowed];
		return {
			Program: () =>
				context.report({
					loc: first.loc,
					message: `Prose comment banned: ${comments.length} in ${rel}, baseline allows ${allowed}. Move the decision to docs/adr and delete the comment.`
				})
		};
	}
};

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	{
		plugins: { portfolio: { rules: { 'no-prose-comments': noProseComments } } }
	},
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			'no-undef': 'off',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		files: ['src/lib/components/Nav.svelte', 'src/routes/+page.svelte'],
		rules: {
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		files: ['src/lib/components/CvModal.svelte'],
		rules: {
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		files: [
			'src/lib/components/Faq.svelte',
			'src/lib/components/Footer.svelte',
			'src/lib/components/ProjectCard.svelte',
			'src/lib/components/StatusContact.svelte',
			'src/lib/components/AsciiTransition.svelte',
			'src/routes/blog/\\[slug\\]/+page.svelte'
		],
		rules: {
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		rules: {
			'portfolio/no-prose-comments': 'error'
		}
	}
);
