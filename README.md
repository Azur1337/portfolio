# Azur · Portfolio

<img src="readme/hero.png" alt="Hero: pixel-art AZUR wordmark on warm paper, rotating text rings on a black field, terminal-style nav" width="100%">

```text
azur@portfolio:~$ whoami
Miguel Cadeddu. Publicly: Azur.
Fullstack engineer (web & systems) & UI/UX designer. Bochum, Germany.

azur@portfolio:~$ cat status.txt
available for part-time & freelance
```

This repository builds my portfolio site, live at
[0x187.dev](https://0x187.dev). The page reads as a terminal session
exploring a developer: warm paper ground, Geist Mono, a 2D ASCII glyph
field on canvas, scroll-driven text reveals, dark editor panels.

The repository is part of the exhibit. The "The code" section of the
site opens this project's own source in a fake editor, so the commits,
the packages, and this README are portfolio pieces too.

## What you are looking at

### ./work

Selected projects, end to end: award-winning tools, an enterprise HR
platform, a Rust/Wasm emulator, and production websites. Each card
hovers over a live ASCII glyph field.

<img src="readme/work.png" alt="Selected work section: dark field with ASCII glyph background and numbered project cards" width="100%">

### ./how-i-think

Nine habits that have saved me from the most bugs, stacked over a
clickable ASCII field. The field is rendered live, not an image.

<img src="readme/how-i-think.png" alt="How I think section: numbered principles over a dark ASCII glyph field" width="100%">

### ./the-code

The hand in the hero is not an image. It is `azur-ascii-renderer`
reading a brightness bitmap, and the editor panel below shows this
repo's own `glyph-field.ts`. See for yourself.

<img src="readme/code.png" alt="The code section: file tree and syntax-highlighted glyph-field.ts in a terminal-styled editor" width="100%">

### ./footer

ASCII art, a mailto CTA, and the links. Sticky, as it should be.

<img src="readme/footer.png" alt="Footer: ASCII art spelling HEY MY NAME IS AZUR above a say hello CTA" width="100%">

## Two engines

The hardest parts of this site are not app code. They live in
standalone packages, built, tested, and versioned on their own, then
consumed as dependencies. Each package has its own repo under the same
account.

| Package               | What it does                                                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `azur-ascii-renderer` | Bakes a glyph atlas once, tiles a phrase across a canvas grid, and tints each cell from a brightness bitmap so a region of the field lights up. Seeded PRNG flicker, hover void, click band. DPI-aware, frame-capped, deterministic, unit-tested. |
| `azur-text-splitter`  | Splits DOM text into lines, words, and characters exactly where the browser painted them (`Range.getClientRects()` + `Range.extractContents()`), tagging each unit with `data-*` attributes and CSS custom properties for staggered reveals.      |

## Stack

| Layer     | Choice                                            |
| --------- | ------------------------------------------------- |
| Framework | SvelteKit + Svelte 5 (runes mode)                 |
| Styling   | Tailwind CSS v4                                   |
| Graphics  | Canvas 2D (no WebGL, no Three.js)                 |
| Language  | TypeScript (strict)                               |
| Runtime   | Bun                                               |
| Motion    | GSAP, Lenis                                       |
| Fonts     | Geist Sans + Geist Mono (variable, self-hosted)   |
| Testing   | Vitest (unit/component) + Playwright (e2e/visual) |

## Run it locally

```sh
bun install
bun run dev      # http://localhost:5173
bun run build    # production build (adapter-node)
bun run check    # type check
bun run lint     # prettier + eslint
bun run test     # unit + component tests
bun run test:e2e # playwright e2e + visual
```

## Deploy

The site builds to a plain Node server (`@sveltejs/adapter-node`) and
runs containerized:

```sh
docker compose up --build   # serves on :3000, healthcheck at /healthz
```

Analytics is a self-hosted Umami instance: cookieless, no consent
banner needed, disclosed in the [imprint](https://0x187.dev/imprint).

## Notes

The screenshots in `readme/` are captured from the production build
with Playwright at 2880x1800, so what you see here is what ships.

---

```text
azur@portfolio:~$ echo $LINKS
https://0x187.dev https://github.com/Azur1337 https://linkedin.com/in/azurdev
```
