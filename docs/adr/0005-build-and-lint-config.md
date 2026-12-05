# build and lint config decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Blog .svx/.md extensions compiled by mdsvex

- `svelte.config.js:34`: .svx/.md are added for the blog (src/posts/*), compiled by mdsvex

## mdsvex highlight returns Svelte {@html} source

- `svelte.config.js:50`: mdsvex expects Svelte source that renders the HTML

## Inline all CSS to eliminate render-blocking requests

- `svelte.config.js:59-63`: inline all component CSS into the initial HTML as <style> tags. Lighthouse // flagged the 3 emitted CSS files as render-blocking requests in the // critical chain (each ~300ms under mobile throttling); inlining trades // ~11KB of extra HTML for zero render-blocking round trips. (This Kit // version takes a byte threshold; 64KB covers every style in the app)

## Disable no-undef for TypeScript projects

- `eslint.config.js:21-22`: typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects. // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-unused-vars-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors

## Lenis hash anchors bypass resolve() rule

- `eslint.config.js:39-41`: Nav.svelte uses in-page hash anchors (#section) that Lenis smooth-scrolls. // That is not SvelteKit route navigation, so the resolve() rule is a false // positive for this file.

## CvModal static asset link bypasses resolve()

- `eslint.config.js:48-49`: CvModal.svelte's download link points at a static asset (/resume-*.pdf), // not a SvelteKit route, so resolve() does not apply.

## External/data-driven hrefs bypass resolve()

- `eslint.config.js:56-58`: These components render external links (GitHub, LinkedIn, press, mailto) // with hrefs coming from the data files, and AsciiTransition navigates to // an already-resolved URL object. resolve() does not apply to any of them.

## App vitest scoped to src; engine packages separate

- `vitest.config.ts:3-4`: The portfolio app's own tests. The engine packages (text-splitter, // ascii-renderer) are separate repos with their own test suites.
