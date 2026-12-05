# Azur · Portfolio

<img src="readme/hero.png" alt="Hero: pixel-art AZUR wordmark on warm paper, rotating text rings on a black field, terminal-style nav" width="100%">

```text
azur@portfolio:~$ whoami
Miguel Cadeddu. Publicly: Azur.
Fullstack engineer (web & systems) & UI/UX designer. Bochum, Germany.

azur@portfolio:~$ cat status.txt
available for part-time & freelance
```

This repo builds [0x187.dev](https://0x187.dev). I took
[contentarchitecture.dev](https://contentarchitecture.dev), a SaaS sales
page, and rebuilt it 1:1 as a terminal session exploring a developer. The
accent is mine: copper `#ae8963`. The live-status dots still use the
reference's orange, `#ff9100`.

The repo is part of the exhibit. The site's "The code" section opens the
renderer's real source in a fake editor, so the commits and this README
are portfolio pieces too.

## What you are looking at

### ./work

Eight projects. The two GFOS builds were competition pieces: 1st place
in 2024 (Workwatch), 2nd in 2025 (Worksale), and neither ever took real
users. HRTime is the opposite, an enterprise platform serving thousands
of users in production. Chip-8 runs a whole CPU in the browser via
WebAssembly; Primitive, my Rust port of fogleman/primitive, I verified
against the Go binary on score trajectory and pixel diff. The cards
show ASCII because the real screenshots only crossfade in on hover.

### ./how-i-think

The nine habits that have saved me from the most bugs. The field behind
them is not an image: a 160x88 brightness bitmap sampled into the glyph
grid at runtime. Click it and a band travels off the screen; its speed
derives from the distance to the far corner, so the crossing takes the
same time on every screen. Habit 001, "Respect the main thread", is why
the renderer bakes its atlas instead of shaping text per frame.

### ./the-code

`packages/` is gitignored here, so the source the editor shows ships as
byte-identical `.txt` mirrors under
`src/lib/assets/ascii-renderer-src/`; the panel's line numbers are the
real file's. The flicker's PRNG is seeded `0x187`, the same number as
the domain.

### ./footer

The art is generated, not typed: `scripts/image-to-ascii.py` maps
luminance onto a glyph density ramp and corrects the cell aspect
(monospace cells are ~0.6 as wide as they are tall) so it fills the
frame. Email is the fastest way to me; I reply within a day or two.

## Two engines

The two hard problems are not app code. Each lives in its own package,
with its own tests.

`azur-ascii-renderer` ([source](https://github.com/Azur1337/ascii-renderer))
draws every glyph field on the site. Shaping text with `fillText` every
frame janked: live text layout is a main-thread cost. So each glyph is
baked once into an offscreen atlas at device-pixel resolution, a frame
is a `drawImage` blit tinted by `globalAlpha`, and only cells whose
glyph or color changed get redrawn. The grid targets ~77 rows, which
reads as dense at 16:9 on any screen.

`azur-text-splitter` drives the reveals. It reads line breaks off the
layout with `Range.getClientRects()` instead of guessing them, then cuts
the DOM at those points, so whatever wrapped the text (a `<br>`,
`text-wrap: balance`, hyphenation, a float) comes out the way the
browser painted it. Emoji and scripts without spaces go through
`Intl.Segmenter` where available.

The reference renders its hero rings in WebGL; mine are plain Canvas 2D.
Matching its charge timing took a CDP screencast, because the reference
would not give up its canvas pixels (`preserveDrawingBuffer: false`):
~0.45 s dead time after press, a near-linear drift to 0.94 scale over
~2 s, release springs back with a small overshoot.

## Stack

| Layer     | Choice                                          |
| --------- | ----------------------------------------------- |
| Framework | SvelteKit + Svelte 5 (runes mode)               |
| Styling   | Tailwind CSS v4                                 |
| Graphics  | Canvas 2D (no WebGL)                            |
| Language  | TypeScript (strict)                             |
| Runtime   | Bun                                             |
| Motion    | GSAP, Lenis                                     |
| Fonts     | Geist Sans + Geist Mono (variable, self-hosted) |
| Hero name | Upheaval, a 20px bitmap font (by énigma)        |

## Run it locally

```sh
bun install
bun run dev      # http://localhost:5173
bun run build    # production build (adapter-node)
bun run check    # type check
bun run lint     # prettier + eslint
bun run test     # app-side vitest; the engine suites live with the engines
```

The Playwright suite runs against the dev server; its specs are not
committed here, so `bun run test:e2e` works on my machine only.

## Deploy

`docker compose up --build` serves the Node build on :3000, healthcheck
at `/healthz`. Component CSS is inlined into the initial HTML:
Lighthouse flagged the three emitted CSS files as render-blocking
(~300 ms each under mobile throttling), so the trade is ~11 KB of extra
HTML for zero round trips. Analytics is a self-hosted Umami, cookieless,
disclosed in the [imprint](https://0x187.dev/imprint).

---

```text
azur@portfolio:~$ echo $LINKS
https://0x187.dev https://github.com/Azur1337 https://www.linkedin.com/in/azurdev/
```
