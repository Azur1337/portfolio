import { getSingletonHighlighter } from 'shiki';

const highlighter = await getSingletonHighlighter({
	themes: ['one-dark-pro'],
	langs: [
		'rust',
		'bash',
		'sh',
		'javascript',
		'typescript',
		'json',
		'yaml',
		'toml',
		'markdown',
		'html',
		'css',
		'svelte',
		'python',
		'go',
		'c',
		'cpp',
		'sql'
	]
});

export function highlightCode(code: string, lang: string): string {
	try {
		return highlighter.codeToHtml(code, { lang, theme: 'one-dark-pro' });
	} catch (e) {
		console.warn(`Failed to highlight code block (lang: ${lang}): ${e}`);
		return `<pre><code>${code}</code></pre>`;
	}
}
