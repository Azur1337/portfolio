import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://100.65.140.83:5175/';
const DUMP = '/workspace/evidence/workspace-dump-1920x1080.json';
const OUT = '/tmp/workspace-verify';
mkdirSync(OUT, { recursive: true });

const PROPS = [
	'font-family',
	'font-size',
	'font-weight',
	'font-style',
	'line-height',
	'letter-spacing',
	'text-transform',
	'text-align',
	'display',
	'position',
	'box-sizing',
	'opacity',
	'visibility',
	'overflow',
	'z-index',
	'isolation',
	'backdrop-filter',
	'padding-top',
	'padding-right',
	'padding-bottom',
	'padding-left',
	'border-top-width',
	'border-right-width',
	'border-bottom-width',
	'border-left-width',
	'row-gap',
	'column-gap',
	'align-items',
	'justify-items',
	'justify-content',
	'align-content',
	'align-self',
	'justify-self',
	'max-width',
	'min-width',
	'min-height',
	'white-space',
	'cursor',
	'pointer-events',
	'list-style-type',
	'list-style-position',
	'vertical-align',
	'text-overflow',
	'text-indent',
	'font-variant',
	'word-spacing',
	'overflow-wrap',
	'word-break',
	'background-repeat',
	'background-size',
	'background-position',
	'animation-name',
	'animation-duration',
	'animation-timing-function',
	'animation-iteration-count',
	'animation-direction',
	'animation-fill-mode',
	'transition-property',
	'transition-duration',
	'flex-direction',
	'flex-wrap',
	'order',
	'grid-auto-flow',
	'flex-grow',
	'flex-shrink',
	'mix-blend-mode',
	'outline-width',
	'outline-style',
	'outline-offset',
	'direction',
	'aspect-ratio'
];

const SAMPLES = [
	['#bn-system', 'bn-board is-active'],
	['#bn-system .bn-mini__n', 'bn-mini__n'],
	['#bn-system .bn-arch__sub', 'bn-arch__sub'],
	['#bn-system .bn-arch__block', 'bn-arch__block'],
	['#bn-system .bn-chip-ai', 'bn-chip-ai'],
	['#bn-system .bn-pane.bn-arch__core', 'bn-pane bn-arch__core'],
	['#bn-system .bn-k', 'bn-k'],
	['#bn-system .bn-arch__surf', 'bn-arch__surf'],
	['#bn-system .bn-arch__list', 'bn-arch__list'],
	['#bn-system .bn-tokens--row', 'bn-tokens bn-tokens--row'],
	['#bn-system .bn-tok__val', 'bn-tok__val'],
	['#bn-system .bn-ailine', 'bn-ailine'],
	['#bn-system .bn-life', 'bn-life'],
	['#bn-system .bn-decide', 'bn-decide'],
	['#bn-system .bn-mini', 'bn-mini']
];

const dump = JSON.parse(readFileSync(DUMP, 'utf8'));
const byClass = new Map();
for (const e of dump.styleDump) {
	if (e.class && !byClass.has(e.class)) byClass.set(e.class, e.styles);
}

const failures = [];
const notes = [];
function check(name, ok, detail) {
	if (ok) notes.push('PASS ' + name);
	else {
		failures.push(name + (detail ? ' :: ' + detail : ''));
		notes.push('FAIL ' + name + (detail ? ' :: ' + detail : ''));
	}
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const consoleErrors = [];
page.on('console', (m) => {
	if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 300));
});
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + String(e).slice(0, 300)));

await page.goto(BASE, { waitUntil: 'load', timeout: 60000 });
await page.locator('#workspace').scrollIntoViewIfNeeded();
await page.waitForTimeout(2000);

const sysVisible = await page.locator('#bn-system').isVisible();
check('system board visible', sysVisible);

const archCount = await page.locator('#bn-system [data-bn-arch-wires] path').count();
check('arch wires = 2 paths', archCount === 2, 'got ' + archCount);
const archD = await page.$$eval('#bn-system [data-bn-arch-wires] path', (ps) =>
	ps.map((p) => p.getAttribute('d') || '')
);
check(
	'arch wire d non-empty, no NaN',
	archD.every((d) => d.length > 5 && !d.includes('NaN')),
	JSON.stringify(archD).slice(0, 120)
);

const fit = await page.evaluate(() => {
	const bn = document.querySelector('#bn-system').closest('.bn');
	const panel = document.querySelector('#ws-board-system');
	const cs = getComputedStyle(bn);
	return {
		transform: cs.transform,
		bnWidth: bn.getBoundingClientRect().width,
		panelWidth: panel.getBoundingClientRect().width,
		listFont: getComputedStyle(document.querySelector('#bn-system .bn-arch__list')).fontSize
	};
});
check(
	'board not scaled (fills panel)',
	fit.transform === 'none' && fit.bnWidth >= fit.panelWidth - 2,
	JSON.stringify(fit)
);
check('board type readable (>=13px)', parseFloat(fit.listFont) >= 13, fit.listFont);

const dup = await page.evaluate(() => ({
	sys: document.querySelectorAll('#bn-system .bn-stage__g').length,
	ops: document.querySelectorAll('#bn-workspace .bn-stage__g').length
}));
check('board-content caption de-duplicated', dup.sys === 0 && dup.ops === 0, JSON.stringify(dup));

const caps = await page.evaluate(() => {
	const ps = [...document.querySelectorAll('#workspace p')].filter(
		(p) => p.classList.contains('font-mono') && p.classList.contains('text-caption-10')
	);
	return ps.map((p) => p.textContent.trim());
});
check(
	'headerRight caption static',
	caps.includes('One token moves \u00b7 every component follows'),
	JSON.stringify(caps)
);

const computed = await page.evaluate(
	({ samples, props }) => {
		const out = [];
		for (const [sel, dumpClass] of samples) {
			const el = document.querySelector(sel);
			if (!el) {
				out.push({ sel, dumpClass, missing: true });
				continue;
			}
			const cs = getComputedStyle(el);
			const styles = {};
			for (const p of props) styles[p] = cs.getPropertyValue(p);
			out.push({ sel, dumpClass, styles });
		}
		return out;
	},
	{ samples: SAMPLES, props: PROPS }
);

let compared = 0;
let mismatched = 0;
const mismatchDetails = [];
for (const c of computed) {
	if (c.missing) {
		mismatchDetails.push(c.sel + ': node not found');
		mismatched++;
		continue;
	}
	const exp = byClass.get(c.dumpClass);
	if (!exp) {
		mismatchDetails.push(c.sel + ': no dump entry for class ' + c.dumpClass);
		continue;
	}
	for (const p of PROPS) {
		const want = (exp[p] || '').trim();
		if (want === '') continue;
		compared++;
		const got = (c.styles[p] || '').trim();
		if (got !== want) {
			mismatched++;
			if (mismatchDetails.length < 40)
				mismatchDetails.push(`${c.sel} [${p}] got "${got}" want "${want}"`);
		}
	}
}
check(
	'computed styles match baseline dump',
	mismatched === 0,
	`${mismatched}/${compared} mismatched`
);
if (mismatchDetails.length) console.log('MISMATCHES:\n' + mismatchDetails.join('\n'));

const palette = await page.evaluate(() => {
	const root = document.querySelector('.board-root');
	const cs = getComputedStyle(root);
	const chip = getComputedStyle(document.querySelector('#bn-system .bn-chip-ai'));
	return {
		bnAccent: cs.getPropertyValue('--bn-accent').trim(),
		interactive: cs.getPropertyValue('--interactive').trim(),
		chipColor: chip.color,
		tokval: document.querySelector('#bn-system .bn-tok__val b')?.textContent
	};
});
check('default token orange', palette.bnAccent === '#ff9100', JSON.stringify(palette));
check('AI chip bronze', palette.chipColor === 'rgb(174, 137, 99)', palette.chipColor);
check('tokval shows token', palette.tokval === '#ff9100', String(palette.tokval));

const h1 = await page.evaluate(() => ({
	ws: document.querySelector('#workspace').getBoundingClientRect().height,
	doc: document.body.scrollHeight
}));
await page.waitForTimeout(3000);
const h2 = await page.evaluate(() => ({
	ws: document.querySelector('#workspace').getBoundingClientRect().height,
	doc: document.body.scrollHeight
}));
check(
	'page height stable (system tab)',
	Math.abs(h1.ws - h2.ws) <= 1 && Math.abs(h1.doc - h2.doc) <= 1,
	JSON.stringify({ h1, h2 })
);

await page.locator('#ws-board-system .board-root').screenshot({ path: OUT + '/system-tab.png' });

await page.click('#bn-system [data-bn-token="#ae8963"]');
await page.waitForTimeout(900);
const afterBronze = await page.evaluate(() => {
	const root = document.querySelector('.board-root');
	return {
		bnAccent: root.style.getPropertyValue('--bn-accent'),
		tokval: document.querySelector('#bn-system .bn-tok__val b')?.textContent,
		checked: document
			.querySelector('#bn-system [data-bn-token="#ae8963"]')
			?.getAttribute('aria-checked'),
		arch: document.querySelectorAll('#bn-system [data-bn-arch-wires] path').length
	};
});
check(
	'token switch recolors board',
	afterBronze.bnAccent === '#ae8963' &&
		afterBronze.tokval === '#ae8963' &&
		afterBronze.checked === 'true' &&
		afterBronze.arch === 2,
	JSON.stringify(afterBronze)
);

await page.click('#bn-system [data-bn-token="#ff9100"]');
await page.waitForTimeout(500);

await page.click('#ws-tab-ops');
await page.waitForTimeout(1800);
const opsVisible = await page.locator('#bn-workspace').isVisible();
check('ops board visible', opsVisible);
await page.waitForTimeout(2500);

const gov = await page.evaluate(() => {
	const wires = document.querySelector('#bn-workspace [data-bn-gov-wires]');
	const fwd = [...wires.querySelectorAll('path.w-fwd')];
	const back = [...wires.querySelectorAll('path.w-back')];
	const d = fwd.map((p) => p.getAttribute('d') || '');
	const diamond = getComputedStyle(document.querySelector('#bn-workspace .bn-gate__d'));
	const yes = getComputedStyle(document.querySelector('#bn-workspace .bn-gate__a'));
	const dot = wires.querySelector('[data-dot]');
	return {
		viewBox: wires.getAttribute('viewBox'),
		fwdCount: fwd.length,
		backCount: back.length,
		clean: d.every((s) => s.startsWith('M') && !s.includes('NaN') && s.length > 10),
		diamondBg: diamond.backgroundColor,
		yesBg: yes.backgroundColor,
		yesColor: yes.color,
		dotCx: dot?.getAttribute('cx'),
		govPos: getComputedStyle(wires).position,
		govInset: getComputedStyle(wires).inset
	};
});
check(
	'gov wires overlay absolute',
	gov.govPos === 'absolute' && gov.govInset === '0px',
	JSON.stringify({ p: gov.govPos, i: gov.govInset })
);
check(
	'gov fwd wires = 10 clean polylines',
	gov.fwdCount === 10 && gov.clean,
	`count=${gov.fwdCount} clean=${gov.clean}`
);
check('gov back wires = 0 (all Yes)', gov.backCount === 0, String(gov.backCount));
check('gate diamond ink', gov.diamondBg === 'rgb(35, 35, 35)', gov.diamondBg);
check('YES badge orange', gov.yesBg === 'rgb(255, 145, 0)', gov.yesBg);
check('YES badge cream text', gov.yesColor === 'rgb(243, 236, 223)', gov.yesColor);
check('travel dot placed', gov.dotCx !== null && gov.dotCx !== undefined, String(gov.dotCx));

await page.waitForTimeout(2500);
const ranCount = await page.locator('#bn-workspace [data-bn-gov-wires] path.w-fwd.is-run').count();
check('travel pulse advances (is-run)', ranCount >= 1, 'is-run=' + ranCount);

await page.click('#bn-workspace [data-bn-gate="g1"]');
await page.waitForTimeout(700);
const afterNo = await page.evaluate(() => {
	const wires = document.querySelector('#bn-workspace [data-bn-gov-wires]');
	const back = [...wires.querySelectorAll('path.w-back')];
	return {
		pressed: document
			.querySelector('#bn-workspace [data-bn-gate="g1"]')
			.getAttribute('aria-pressed'),
		answer: document.querySelector('#bn-workspace [data-bn-gate="g1"] [data-bn-gate-answer]')
			.textContent,
		backCount: back.length,
		backClean: back.every(
			(p) => (p.getAttribute('d') || '').startsWith('M') && !p.getAttribute('d').includes('NaN')
		),
		target: document
			.querySelector('#bn-workspace .bn-phase--empathise')
			?.classList.contains('is-target'),
		blocked: document
			.querySelector('#bn-workspace .bn-phase--ideate')
			?.classList.contains('is-blocked'),
		defineBlocked: document
			.querySelector('#bn-workspace .bn-phase--define')
			?.classList.contains('is-blocked')
	};
});
check(
	'gate No: aria-pressed=false + answer No',
	afterNo.pressed === 'false' && afterNo.answer === 'No',
	JSON.stringify(afterNo)
);
check(
	'gate No: back wire renders clean',
	afterNo.backCount === 1 && afterNo.backClean,
	JSON.stringify({ c: afterNo.backCount, clean: afterNo.backClean })
);
check(
	'gate No: phases blocked/target',
	afterNo.target === true && afterNo.blocked === true && afterNo.defineBlocked === false,
	JSON.stringify(afterNo)
);

await page.click('#bn-workspace [data-bn-gate="g1"]');
await page.waitForTimeout(500);

const h3 = await page.evaluate(() => ({
	ws: document.querySelector('#workspace').getBoundingClientRect().height,
	doc: document.body.scrollHeight
}));
await page.waitForTimeout(3000);
const h4 = await page.evaluate(() => ({
	ws: document.querySelector('#workspace').getBoundingClientRect().height,
	doc: document.body.scrollHeight
}));
check(
	'page height stable (ops tab)',
	Math.abs(h3.ws - h4.ws) <= 1 && Math.abs(h3.doc - h4.doc) <= 1,
	JSON.stringify({ h3, h4 })
);

await page.locator('#ws-board-ops .board-root').screenshot({ path: OUT + '/ops-tab.png' });

await page.click('#ws-tab-product');
await page.waitForTimeout(1500);
const productCards = await page.locator('#ws-board-product .ws-card').count();
check('product tab intact', productCards > 0, 'cards=' + productCards);
await page.locator('#ws-board-product').screenshot({ path: OUT + '/product-tab.png' });

check('0 console errors', consoleErrors.length === 0, consoleErrors.join(' | ').slice(0, 500));

await browser.close();

console.log('\n=== RESULTS ===');
for (const n of notes) console.log(n);
console.log(failures.length ? `\n${failures.length} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures.length ? 1 : 0);
