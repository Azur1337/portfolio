# ascii-renderer

[![npm version](https://img.shields.io/npm/v/azur-ascii-renderer)](https://www.npmjs.com/package/azur-ascii-renderer)

A 2D ASCII glyph-field renderer. It prints a phrase as a field of glyphs on a
canvas, one ink colour over a ground, with per-cell opacity taken from a
brightness bitmap. On top of that it layers four effects: a per-cell twinkle,
a stipple hover dissolve, a click ripple, and an entrance wave. Every effect is
a toggle, so the same renderer is a full interactive field or a plain static
backdrop.

## Install

```
npm install azur-ascii-renderer
```

## Quick start

```ts
import { createAsciiRenderer } from 'azur-ascii-renderer';

const canvas = document.querySelector('#field');
const renderer = createAsciiRenderer(canvas, {
	phrase: 'AZUR · '
});

function resize() {
	renderer.resize(canvas.clientWidth, canvas.clientHeight, devicePixelRatio);
}
window.addEventListener('resize', resize);
resize();

const start = performance.now();
(function frame(now) {
	renderer.render(now - start);
	requestAnimationFrame(frame);
})(start);
```

That's a plain field of faint text on a dark ground. No lit region, no effects
beyond the entrance wave.

## The hand asset

The package ships with a sample brightness bitmap (a hand) that lights up a
region of the field. It's a separate entry, so the core stays general:

```ts
import { createAsciiRenderer } from 'azur-ascii-renderer';
import { hand } from 'azur-ascii-renderer/hand';

const renderer = createAsciiRenderer(canvas, { ...hand });
```

Spreading `hand` sets the bitmap, its dimensions, the glyph atlas, and the
phrase. The hand lights up the right half of the field; the rest stays faint.

Move the pointer over the field and glyphs dissolve in a stipple disc around
the cursor. Click and a ripple wavefront expands out, scrambling glyphs and
flashing them to full opacity as it passes.

## The model

Each cell draws one glyph from the atlas in `color`, at an opacity of
`pow(brightness, 0.6)`. Brightness comes from the bitmap inside the lit region
and from `backgroundBrightness` outside it, so a field without a bitmap is a
uniform faint texture. Cells only repaint when their glyph or quantized
opacity changes, which keeps idle frames near free.

The twinkle is a per-cell sine oscillator: a cell whose phase crosses the
threshold scrambles its glyph at 2.5Hz until the phase falls back. It is gated
to the lit region, or spread over the whole field with `backgroundTwinkle`.

## Options

| option                 | default    | what it does                                       |
| ---------------------- | ---------- | -------------------------------------------------- |
| `phrase`               | (required) | the text that tiles across the field               |
| `atlas`                | full ASCII | the glyph set; must cover every char in the phrase |
| `bitmap`               | `null`     | a brightness bitmap (0-255) for a lit region       |
| `bitmapCols`           | `0`        | the bitmap width in cells                          |
| `bitmapRows`           | `0`        | the bitmap height in cells                         |
| `regionWidthFraction`  | `0.5`      | how wide the lit region is                         |
| `regionHeightFraction` | `0.9`      | how tall the lit region is                         |
| `regionXFraction`      | `null`     | where the region's left edge sits (null = right)   |
| `regionYFraction`      | `null`     | where the region's top edge sits (null = bottom)   |
| `backgroundColor`      | `#232323`  | the canvas ground                                  |
| `color`                | `#ffffff`  | the ink glyphs are printed in                      |
| `backgroundBrightness` | `0.01`     | opacity floor for cells outside the lit region     |
| `backgroundTwinkle`    | `false`    | spread the twinkle over the whole field            |
| `entrance`             | `true`     | play the entrance wave from the model centre       |
| `font`                 | mono stack | the font family                                    |
| `cellAspect`           | `0.55`     | the width/height ratio of a glyph cell             |
| `cellHeight`           | derived    | a fixed cell height in CSS px (null = viewport/77) |

## Methods

`resize(w, h, dpr)`, `setCellHeight(h?)`, `setRegion({width?, height?, x?, y?})`,
`render(timeMs)`, `setPhrase(text)`, `pointer(x, y)`, `pointerClear()`,
`click(x, y)`, `destroy()`. Pointer and click coordinates are CSS pixels
relative to the canvas.

## Demo

The `demo/` folder has a Vite demo with the interactive field (`/`) and the
plain backdrop (`/backdrop.html`).

```
bunx vite demo/
```

## License

MIT
