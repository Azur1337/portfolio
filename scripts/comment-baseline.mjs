// Count prose comments per file and write .comment-baseline.json (the ratchet).
// Re-running after deletions shrinks the baseline; re-running after ADDING prose
// comments fails, which is the point of the ratchet.
// Usage: node scripts/comment-baseline.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASELINE = path.join(ROOT, '.comment-baseline.json');
const DIRECTIVE =
	/^(eslint-disable|svelte-ignore|prettier-ignore|@ts-|@vitest-environment|@type|!\s)/;

const roots = [
	'src',
	'packages/ascii-renderer/src',
	'packages/ascii-renderer/tests',
	'packages/ascii-renderer/demo',
	'packages/ascii-renderer/assets',
	'packages/text-splitter/src',
	'packages/text-splitter/tests',
	'e2e',
	'scripts'
];
const rootFiles = [
	'eslint.config.js',
	'vite.config.ts',
	'svelte.config.js',
	'vitest.config.ts',
	'playwright.config.ts'
];

function walk(dir, out) {
	for (const entry of readdirSync(dir)) {
		const p = path.join(dir, entry);
		const st = statSync(p);
		if (st.isDirectory()) walk(p, out);
		else if (/\.(ts|js|mjs|svelte)$/.test(entry)) out.push(p);
	}
}

const files = [];
for (const r of roots) {
	const abs = path.join(ROOT, r);
	if (existsSync(abs)) walk(abs, files);
}
for (const r of rootFiles) {
	const abs = path.join(ROOT, r);
	if (existsSync(abs)) files.push(abs);
}

// count prose comment nodes: // lines, /* */ blocks, <!-- --> blocks
function countComments(src) {
	let count = 0;
	let inBlock = false;
	for (const raw of src.split('\n')) {
		const line = raw.trim();
		if (inBlock) {
			if (line.includes('*/') || line.includes('-->')) inBlock = false;
			continue;
		}
		if (line.startsWith('//')) {
			if (!DIRECTIVE.test(line.slice(2).trim())) count++;
		} else if (line.startsWith('/*')) {
			if (!DIRECTIVE.test(line.slice(2).trim())) count++;
			if (!line.includes('*/')) inBlock = true;
		} else if (line.startsWith('<!--')) {
			count++;
			if (!line.includes('-->')) inBlock = true;
		}
	}
	return count;
}

const baseline = {};
for (const f of files) {
	const rel = path.relative(ROOT, f);
	const n = countComments(readFileSync(f, 'utf8'));
	if (n > 0) baseline[rel] = n;
}

const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
const grown = Object.entries(baseline).filter(([k, v]) => (prev[k] ?? 0) < v);
if (grown.length && existsSync(BASELINE)) {
	console.error('ratchet violated, prose comments were added:');
	for (const [k, v] of grown) console.error(`  ${k}: ${prev[k] ?? 0} -> ${v}`);
	console.error('delete the comments or move decisions to docs/adr, then rerun.');
	process.exit(1);
}

writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + '\n');
const total = Object.values(baseline).reduce((a, b) => a + b, 0);
console.log(`baseline written: ${Object.keys(baseline).length} files, ${total} prose comments`);
