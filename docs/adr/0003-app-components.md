# app components decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Separate noise fields for cover/reveal

- `src/lib/components/AsciiTransition.svelte:71-76`: Coarse value-noise field: random corners on a 7x5 lattice sampled over a 6x4 * grid with smoothstep bilinear interpolation plus per-cell jitter, normalized * into [0, OFFSET_SPAN]. Cover and reveal each get their own field so the two * fronts do not trace the same holes.

## Ragged front via per-cell threshold

- `src/lib/components/AsciiTransition.svelte:177-178`: Backdrop: one solid rect once covered, otherwise only the cells whose // local progress passed the threshold, so the front stays ragged.

## Reduced motion keeps short crossfade

- `src/lib/components/AsciiTransition.svelte:336-337`: Reduced motion still transitions, just as a short plain crossfade // (runTransition reads the media query and swaps the glyph field out).

## Charge timing matches reference

- `src/lib/components/canvas/TextRings.svelte:43-44`: reference charge: ~0.45s dead time after press, then a slow near-linear // drift to ~0.94 scale over ~2s; release springs back with a small overshoot

## Hint shown on touch pointers only

- `src/lib/components/canvas/TextRings.svelte:490`: the reference keeps its hint hidden for fine pointers; show it on touch only

## Mixed href kinds force lint disable

- `src/lib/components/Footer.svelte:79`: href is a mix of resolve()d internal paths and literal external URLs

## Card root stays a div (no nested anchors)

- `src/lib/components/ProjectCard.svelte:52-54`: The card root stays a div: press links below would nest inside a card-wide anchor, which is invalid HTML and breaks SSR hydration. The media block and the title carry the link instead.

## Fill animates width, not scaleX

- `src/lib/components/ReadingProgress.svelte:15-16`: width (not scaleX) so the gradient stays anchored to the viewport: // the color bands sit at fixed page positions, not compressed into the fill

## Sundown gradient for progress fill

- `src/lib/components/ReadingProgress.svelte:54-55`: sundown on the horizon: status orange that swells into a golden core around 65-80%, blended instead of hard-banded, with a soft halo
