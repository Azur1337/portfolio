# tests and probe scripts decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Bright-pixel ratio detects glyph void

- `e2e/hero-rings.spec.ts:3-5`: Fraction of sampled pixels that are bright glyph ink (>140 lum) in a disk * of `radius` css px around the rings canvas center. The void replaces glyphs * with dim dots, so mean luminance barely moves; bright-pixel fraction does.

## Sample void interior to avoid edge dilution

- `e2e/hero-rings.spec.ts:31-32`: the void hides glyphs within min(w,h) * 0.085 of the cursor; // sample well inside that radius so edge glyphs can't dilute the signal

## Desktop hint hidden per reference parity

- `e2e/hero-rings.spec.ts:47`: the desktop hint stays hidden (reference parity)

## Transition capture mirrors reference probe

- `e2e/transition.spec.ts:1-5`: Captures our page-swap transition frames the same way the reference site was // probed (scripts/probe-ref-transition2.mjs): in-page rAF capture of the // [data-ascii-curtain] canvas plus phase/url event timings. // Frames land in tmp/our-transition/{normal,reduced}/ for visual comparison // against tmp/ref-transition/curtain/.

## Skip unreadable curtain frames

- `e2e/transition.spec.ts:57`: canvas not readable

## Warm route before timing capture

- `e2e/transition.spec.ts:82`: Warm the route so dev-mode compile time does not pollute the timings.

## Reduced-motion swap threshold under 1200ms

- `e2e/transition.spec.ts:114`: 180ms per phase plus nav latency: far below the 720ms glyph variant.

## Ignore fetch errors until dev server up

- `scripts/capture-transition.mjs:21`: not up yet

## beforeNavigate hook starts transition

- `scripts/capture-transition.mjs:37`: Trigger a SPA navigation that changes pathname (beforeNavigate starts the transition).

## ASCII art reproduces reference full-bleed look

- `scripts/image-to-ascii.py:2-11`: Image -> ASCII art (luminance mapped to character density). Reproduces the reference site's full-bleed ASCII look: bright image regions become dense glyphs, dark regions become sparse/space. Output is a plain .txt asset meant to be imported with Vite's `?raw` and shown in a <pre>, exactly like the existing footer ASCII art. Usage: python scripts/image-to-ascii.py INPUT.png OUTPUT.txt [--cols 160] [--ramp " .:-=+*#%@"]

## ASCII density ramp ordered dark to light

- `scripts/image-to-ascii.py:18`: # Dark -> light. Leftmost char = darkest cell, rightmost = brightest.

## Composite alpha onto white before ASCII mapping

- `scripts/image-to-ascii.py:25`: # Composite transparency onto white so cut-outs don't read as black.

## Cell aspect ratio corrects ASCII display scaling

- `scripts/image-to-ascii.py:33-35`: # `cell` is the monospace glyph height/width ratio (advance width vs line # height). ~0.6 for Geist Mono, ~0.5 for a generic 2:1 cell. Scaling rows by # it keeps the displayed ASCII aspect true so it fills the frame on both axes.

## Luminance via PIL Rec. 601 grayscale

- `scripts/image-to-ascii.py:43`: # Perceptual luminance (Rec. 601) via the grayscale channel directly.

## Reference ring canvas is WebGL; use CDP screencast

- `scripts/probe-ref-charge2.mjs:1-3`: Measure the reference charge curve via CDP screencast frames (the ring canvas is // WebGL with preserveDrawingBuffer=false, so in-page pixel reads return empty). // Usage: node scripts/probe-ref-charge2.mjs

## Charge-scale fit ignores void bins below 60px

- `scripts/probe-ref-charge2.mjs:113-114`: best scale s (idle profile sampled at b/s) minimizing distance to frame profile, // ignoring the void region (bins below 60px radius)

## Settle fonts/animations before footer probe

- `scripts/probe-ref-footer.mjs:17`: let fonts/hero animations settle

## Hover triggers Next.js prefetch before capture

- `scripts/probe-ref-transition2.mjs:42`: await page.waitForTimeout(1200); // let Next.js prefetch the route
