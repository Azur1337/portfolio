# Comment review: issue backlog

The GitHub token in this environment lacks issue-write access (403 on
`POST /repos/Azur1337/portfolio/issues`), so the excuse-class findings from the
comment review are recorded here for filing manually.

## 1. mdsvex wrapper string-replaces dependency output to dodge Svelte 5 deprecation

`svelte.config.js` wraps mdsvex and string-replaces its output because
mdsvex 0.12.8 still emits the frontmatter metadata export as
`<script context="module">`. The comment justifying this hack was deleted; the
hack remains.

Fix options: patch the dependency (patch-package / bun patch), upgrade to an
mdsvex release that emits Svelte 5-compatible module scripts, or drop mdsvex
for a lighter markdown pipeline. The string-replacement wrapper is fragile: any
mdsvex output change silently breaks the blog build.

## 2. Dead defensive branch in glyph-field atlas guard rationalised by comment

`packages/ascii-renderer/src/glyph-field.ts` had
`if (!atlas) return; // no atlas (shouldn't happen in a browser)`. The comment
rationalised a dead defensive branch; the comment is deleted, the branch
remains.

Fix: make the atlas a required constructor input (throw on missing) or remove
the guard entirely, so the unreachable path cannot propagate through the render
loop.

## 3. Click-band blend skips alpha on false bandS == 1 premise

`packages/ascii-renderer/src/glyph-field.ts` carried
`// bandS is 1, so the blend lands exactly on the click color` next to code that
skips the alpha blend on that premise. The premise is false: the bandS gate is
`> 0.5` and the peak is 0.8, so bandS is never 1. The comment is deleted; the
incorrect blend shortcut remains.

Fix: either blend correctly (use the alpha path for all bandS values) or restate
the intended hard-edge behaviour without the false `bandS == 1` claim.
