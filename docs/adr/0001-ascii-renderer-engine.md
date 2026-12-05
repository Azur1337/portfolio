# ascii renderer engine decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Hand asset as ./hand sub-export

- `packages/ascii-renderer/assets/hand.ts:4-8`: A sample brightness bitmap (160x88) with its glyph atlas and phrase. Not part // of the core renderer. Spread it into the options to use it: // //   import { hand } from 'azur-ascii-renderer/hand'; //   createAsciiRenderer(canvas, { dark: true, ...hand });

## Backdrop demo keeps flicker for life

- `src/lib/assets/ascii-renderer-src/demo/backdrop.ts.txt:3-5`: the backdrop: just a field of faint text on a dark ground. No lit region // (no bitmap), no hover void, no click band. The flicker is left on for a // subtle sense of life; set flickerCount: 0 for a fully static field.

## Gate start on font load

- `src/lib/assets/ascii-renderer-src/demo/main.ts.txt:30-31`: the font size is measured off "M" at resize time, so wait for Geist Mono to // load first; otherwise the fallback font's metrics get baked in

## Glyph-field architecture overview

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:1-7`: A full-screen field of one static phrase, printed as ASCII on a canvas. // // The phrase is tiled across a grid that fills the canvas (no scroll). The grid // resolution is derived from the canvas size, so a smaller screen gets fewer, // larger characters. An optional brightness bitmap lights up a region: outside // it the text is faint, inside it the text lights up. Random character slots // flicker to other glyphs for a few seconds, then settle back.

## 77-row density target

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:11-13`: target ~77 rows of cells so the field reads as dense at a 16:9 viewport. // the cell size is derived from the viewport, so the density holds at any // resolution.

## Bitmap optional, sampled to grid

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:32-36`: the brightness bitmap and its dimensions. The bitmap is sampled down to the * current grid so the shape keeps its detail at any size. Omit it for a plain * phrase field with no lit region.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:34-38`: the brightness bitmap that lights up a region of the field (0-255 per cell). * Omit it for a plain phrase field with no lit region (a backdrop); pass your * own bitmap for a different shape.

## Region anchor defaults bottom-right

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:44-52`: fraction of the width where the hand's left edge sits (0-1). When unset the * hand is anchored to the right edge. */ regionXFraction?: number; /** * fraction of the height where the hand's top edge sits (0-1). When unset the * hand is anchored to the bottom edge.

## cellHeight overrides derivation

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:56-61`: a fixed cell height in CSS pixels. When set, the field uses this cell size * instead of deriving it from the canvas height, so the text stays the same * size no matter how tall the canvas is (a tall section backdrop, for * example). Omit it to derive the cell size from the canvas.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:62-67`: a fixed cell height in CSS pixels. When set, the field uses this cell size * instead of deriving it from the canvas height, so the text stays the same * size no matter how tall the canvas is. Omit it to derive the cell size * from the canvas.

## Scatter breaks tile repetition

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:63-67`: fraction of cells (0-1) swapped for random atlas glyphs. Breaks up the * phrase's lockstep repetition so a tiled field reads as texture instead of * a repeating pattern. 0 (default) keeps the phrase clean.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:69-73`: fraction of cells (0-1) swapped for random atlas glyphs. Breaks up the * phrase's lockstep repetition so a tiled field reads as texture instead of * a repeating pattern. 0 (default) keeps the phrase clean.

## Jitter scale endpoints 0=circle 1=blobby

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:80-83`: how far the void's edge wanders from a clean circle (0 = circle, * 1 = very blobby)
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:97-100`: the click band: how far the edge wanders from a clean circle (0 = circle, * 1 = very blobby)
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:86-89`: how far the void's edge wanders from a clean circle (0 = circle, * 1 = very blobby)
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:103-106`: the click band: how far the edge wanders from a clean circle (0 = circle, * 1 = very blobby)

## Screen-size-independent click duration

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:85-90`: the click band: how long it takes to travel from the click point to fully * off the screen (ms). The band's speed is derived from this and the distance * to the far corner, so it always takes the same time to finish no matter the * screen size.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:91-96`: the click band: how long it takes to travel from the click point to fully * off the screen (ms). The band's speed is derived from this and the distance * to the far corner, so it always takes the same time to finish no matter the * screen size.

## Sparse click band via density gaps

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:107-110`: the click band: fraction of the letters under the band that light up (the * rest are left as gaps, so the band reads as sparse, not solid). 0-1
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:113-116`: the click band: fraction of the letters under the band that light up (the * rest are left as gaps, so the band reads as sparse, not solid). 0-1

## Seeded PRNG for stable flicker

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:122`: a tiny deterministic PRNG so the flicker is stable across re-renders

## Cell sentinel encodings (-1 = space)

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:160-166`: the base character per cell (atlas index), or -1 for a space private base: Int16Array = new Int16Array(0); // the hand brightness per cell (0-255), or undefined for a plain backdrop private brightness?: number[]; // per-cell flicker state: start time, or -1 when not flickering

## Void strength eases to avoid pop

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:173-175`: the hover void: pointer position (canvas px), whether it is on the // canvas, and a 0-1 strength that eases in/out so the void fades instead // of popping

## Viewport hint caps click-band size

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:208-210`: the visible viewport height in CSS px (0 = the canvas is the viewport); // sizes the click band so a canvas taller than the screen doesn't get a // screen-swallowing ring
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:463-467`: tell the field how tall the visible viewport is (CSS px). the click // band's ring width and travel distance are sized against this instead of // the canvas height, so a canvas taller than the viewport (a mobile // section backdrop) gets a screen-sized ring, not a screen-swallowing one. // 0 (default) = the canvas is the viewport.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:135-140`: tell the field how tall the visible viewport is (CSS px). the click * band's ring is sized against this instead of the canvas height, so a * canvas taller than the viewport gets a screen-sized ring. 0 (default) * = the canvas is the viewport.
- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:409-413`: a canvas far taller than the viewport (a mobile section backdrop): // the ring's width derives from the viewport hint, not the canvas // height. without a hint the band is wider than the screen and lights // every visible cell at once; with a 400px hint the initial disc stays // proportional to the visible area.

## Pre-baked region colour keys

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:235-237`: the hand's color per region cell, packed as a rounded rgb key and baked at // rebuild/theme time. the brightness is static between those events, so the // per-frame loop reads this instead of redoing the pow/lerp per cell.
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:590-592`: bake the hand's color per region cell into a packed rgb key. the // brightness is static between rebuilds, so the pow/lerp work happens once // here instead of in every frame's cell loop.

## Active-list flicker tracking

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:243-245`: active flicker state: flickerIdx[0..flickerActive) lists the flickering // cells and flickerStep[i] remembers each one's last re-roll tick, so a // frame touches only the active cells instead of scanning the whole grid.

## Dirty-cell redraw with sentinels

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:250-251`: last rendered state per cell, so a frame only redraws cells that changed. // -1 sentinel means "nothing rendered here yet" (forces a first draw).
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:834-837`: dirty-cell redraw: only cells whose glyph or color changed since the // last frame are blitted. on a full redraw (first frame, resize, theme or // phrase change) the canvas may be stale, so the whole background is // painted once up front; afterwards only glyph->space cells are cleared.

## Baked atlas blit instead of fillText

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:258-265`: the baked glyph atlas: every atlas glyph rendered once to an offscreen // canvas, so a frame blits with drawImage instead of re-shaping text with // fillText (live text layout is the main-thread cost that made the field // janky). Baked at device-pixel (dpr) resolution so the per-frame blit is a // 1:1 copy (no blur). The atlas is white in dark mode (glyphs are lighter // than the ground) and black in light mode (glyphs are darker); the per-cell // color is applied as a globalAlpha tint at blit time. Rebuilt on resize // (cell size / font / dpr change) and on theme change.
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:472-477`: bake the glyph atlas: render every atlas glyph once to an offscreen canvas. // A frame then blits a glyph with drawImage (a cheap texture copy) instead of // re-shaping it with fillText (live text layout, the main-thread cost that // made the field janky). Baked at device-pixel (dpr) resolution so the blit // is a 1:1 copy. The atlas is white in dark mode and black in light mode; // the per-cell color is applied as a globalAlpha tint at blit time.

## wasAnimating idle-skip guard

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:272-274`: idle-skip bookkeeping: after the void/wave effects end, exactly one more // frame must scan the grid to clear their cells; this remembers that the // previous frame still had an effect running.

## Dark/light ink-field palette

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:305-307`: the hand's core ink and the faint field color. In dark mode the field // is a near-black grey just above the background and the core is a mid // grey; in light mode they flip.

## Click highlight capped at ink brightness

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:334-335`: default the highlight to the ink color so it never exceeds the hand's // core brightness (an explicit clickColor still wins)
- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:401-402`: follow the ink color (set just above) so the highlight never exceeds the // hand's core brightness (an explicit clickColor still wins)

## Viewport-relative band geometry

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:358-360`: the band's geometry is viewport-relative: on a canvas taller than the // viewport (a mobile section backdrop) the raw canvas height would make // the ring wider than the screen, lighting every visible letter at once

## Corner-distance bound for wave travel

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:362-365`: the farthest the ring has to travel to leave the visible area. when // the canvas is (about) the viewport, that is the farthest canvas corner // from the click point; on a taller canvas the visible box is refH tall // and contains the click, so bound it by the box's diagonal.

## MaxR includes sigma+jitter margin

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:375-379`: the band is a ring ~3 sigma wide, and its edge wanders by the jitter, // so it has fully left the visible area only once its inner edge (worst // case) has passed the farthest corner. Grow the radius to there, not to // the corner itself, or the tail of the band would sit on the corner and // fade out in place instead of moving off the screen.

## Theme flip forces full repaint

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:407-408`: the theme flip changes the color key of every cell (and the background // itself), so the whole field must be repainted from scratch

## Minimum cell size for readability

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:421-425`: derive the cell size from the viewport so the field keeps its density at // any resolution. a minimum cell size keeps the text readable on small // screens (where the grid simply gets fewer, larger characters). a fixed // cellHeight (when set) overrides the derivation, so the text stays the // same size no matter how tall the canvas is.

## Font sized so glyph fills cell width

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:432-433`: size the font so a glyph is exactly one cell wide (measured off "M"), // which fills the cell with no horizontal gap

## setRegion re-derives the grid

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:450-454`: update the lit region's fractions after construction. hosts that measure // the region off a canvas whose size changes after boot (e.g. a mobile // section that grows as reveals/fonts land) would otherwise keep sampling // the bitmap into a stale, stretched region — which smears the shape and // turns its per-cell noise into random highlights. re-derives the grid.
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:129-133`: update the lit region's fractions after construction (e.g. when the host * measures them off a canvas that changes size after boot). omitted values * keep their current setting.

## Canvas width assignment clears surface

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:490`: this.atlasCanvas.width = w; // also clears the canvas

## globalAlpha tint approximation

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:504-509`: the globalAlpha that tints the (white/black) atlas glyph to the target // color over the background. In dark mode the atlas is white and the glyph // sits between the ground and white: a = (col - bg) / (255 - bg). In light // mode the atlas is black and the glyph sits between the ground and black: // a = (bg - col) / bg. Averaged over the channels (the colors are near- // grayscale, so the per-channel difference is sub-pixel).

## Hashed row offsets break diagonals

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:550-553`: the phrase, tiled across the whole grid. each row starts at a hashed // offset so the rows don't line up into a diagonal pattern. a fraction of // cells are swapped for random glyphs (scatter) so the repetition reads as // texture instead of a clean wallpaper pattern.

## Per-tick hashed flicker glyphs

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:662`: hash the cell + step so each tick is a stable random glyph

## Flicker target capped at 5% of grid

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:673-677`: start new flickers up to the target count. the target is capped to a // fraction of the grid: flickerCount is a desktop-scale number, and on a // small canvas (a phone field with few, large cells) an uncapped 800 would // leave every letter constantly re-rolling. on a full desktop grid the cap // never binds (800 < 5% of ~17k cells).

## Disable smoothing for 1:1 atlas blits

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:703-704`: the atlas is baked at the exact cell size, so blits are 1:1 and need no // smoothing (keeps the glyphs crisp at any dpr)

## Effect bounding boxes limit per-cell cost

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:709-711`: the hover void: ease its strength toward the pointer state, then work // out the bounding box of cells it can reach (so the per-cell cost is // paid only near the pointer)

## Void radius width cap for phones

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:718-720`: cap the void radius by a fraction of the canvas width so it stays a // reasonable size on narrow/portrait screens (phones) instead of // swallowing the viewport; on wide desktops the height-based value wins

## No ramp-in on click band

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:743-750`: no ramp-in: the band lights at full strength from the first frame. // (A ramp-in combined with the hard bandS threshold below delayed the // first visible light until the ring had already traveled ~200px, so // the wave appeared to start at the hover void's edge instead of at // the click point.) The ring's own Gaussian edge already fades each // cell in and out as it passes, so the wave needs no extra envelope // while traveling; the tail only matters after it has crossed the // canvas (which maxR guarantees it has by `duration`).

## Per-wave annulus bounding boxes

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:758-760`: precompute each wave's annulus in cell coordinates (like the void's // bounding box) so the per-cell wave cost is paid only near a ring. the // union box gates the whole block for cells far from every ring.

## Hard-edged ring threshold 0.5

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:928-932`: hard-edged ring: fully lit or not, no in-between tones (matches the // reference and keeps the dirty-cell count to just the ring's edge) // gaps: only a fraction of the letters under the band light up (the // rest stay as gaps), so the band reads as sparse rather than a // solid wall of highlighted text

## Staggered flicker phase in band

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:934-936`: the lit letters flicker to other characters. Each letter has // its own phase offset, so they re-roll at different times // instead of all at once

## Run-batched tint on full redraw

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:950-952`: run-batch the tint: the field is one color except the // hand/void/click, so globalAlpha is only touched when the key // changes (start each full redraw from a sentinel)

## Clear cell before re-blit

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:961-964`: the cell changed, so clear its rect back to the background first // (at full opacity) to wipe the stale glyph, then blit the new one // on top. without this the new glyph stacks on the old and the // partial-alpha tint accumulates frame over frame.

## Reset globalAlpha for other canvas users

- `src/lib/assets/ascii-renderer-src/src/glyph-field.ts.txt:998-999`: reset the tint for other canvas users (the next frame re-sets it for its // first run, so there is no cross-frame state to carry)

## Atlas extras feed flicker re-rolls

- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:5-6`: the full printable ASCII set (space through tilde). the default glyph atlas, // so any phrase renders; the extras are what the flicker re-rolls to.

## Hand bitmap ships as opt-in asset

- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:10-13`: a brightness bitmap and the content it prints. the shape of a loadable asset: // spread one into the renderer options to use it. export interface BitmapSpec { /** the brightness values (0-255), row-major, top-left first

## Atlas must cover phrase characters

- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:19`: the glyph set the region prints with (must cover the phrase's characters)
- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:28-32`: the glyph atlas: the set of characters the field can print. It must include * every character in the phrase; the extra characters are what the flicker * re-rolls to. Defaults to the full printable ASCII set.

## Ink defaults to mid grey in dark

- `src/lib/assets/ascii-renderer-src/src/index.ts.txt:54`: the ink color the lit region's core is printed in (defaults to a mid grey in dark)

## Pure math module for canvas-free tests

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:1-5`: The brightness -> color math, pulled out so it's testable without a canvas. // // A brightness (0-255) maps to an ink color by interpolating between the faint // field color and the core ink color, with a gentle 0.85 power so the mid tones // fall off smoothly.

## 0.85 gamma for mid-tone falloff

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:15-16`: the brightness curve: a gentle 0.85 power so the mid tones fall off smoothly // toward the core. Anchored at 0 and 1.

## Integer hash instead of PRNG per cell

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:47-48`: a fast 1D integer hash in [0, 1). Cheaper than a full PRNG, used for the // per-cell gap decision and the staggered flicker phase in the click band.

## Value noise for organic effect edges

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:64-66`: smooth value noise in [0, 1]. Deterministic and continuous: nearby points // get nearby values. That is what lets the hover void's edge wander organically // instead of reading as a clean circle.

## Click band annulus semantics

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:81-88`: the click band: how much a cell `dist` px from the click point is // highlighted when the band's center radius is `radius`. The band is a ring // (annulus) centered on the radius, with a soft falloff of width `sigma`. As // the radius grows the band moves outward, so each cell is highlighted only // while the band passes over it (never the whole canvas at once). `noise` // (0-1, from noise2) wanders the band's radius so the edge is not a clean // circle, and `jitter` scales how far it wanders (0 = a clean circle). `peak` // is the max highlight strength.

## 3-sigma cutoff for band spread

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:100`: if (d * d > 9) return 0; // beyond 3 sigma the band is negligible

## Void erases solid core with thin rim

- `src/lib/assets/ascii-renderer-src/src/lookup.ts.txt:104-108`: the hover void: how much a cell `dist` px from the pointer is erased. // `noise` (0-1, from noise2) breaks up the circular edge and `jitter` scales // how far the edge wanders (0 = a clean circle). The core is a solid erase // (the text reads as vanishing, not fading) and only the outer `edge` fraction // of the radius is a soft rim, so the hole has a thin shadow outline.

## Test palette mirrors renderer defaults

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:16`: the dark-mode colors: faint field just above the background, core a mid grey

## Jitter radius arithmetic in tests

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:125`: the max jittered radius with noise 1 and jitter 0.4 is 1.4 * 100 = 140
- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:140-141`: d = 90: inside the core of the pushed-out radius (140), in the rim of // the base radius (100), and outside the pulled-in radius (60)

## Band jitter arithmetic in tests

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:172-173`: d = 130: near the pushed-out band (noise 1, r = 125), mid for the base // radius (100), and far from the pulled-in band (noise 0, r = 75)

## Hand bitmap brightness bands in tests

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:249`: faint cells (1-15) form the fingertips/edges

## Fake-canvas testing for dirty-cell logic

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:256-263`: --------------------------------------------------------------------------- // dirty-cell redraw logic // // The refactor makes render() only issue canvas draw calls for cells whose // rendered state (glyph index + color key) changed since the last frame. We // test that STATE LOGIC with a fake canvas 2d context that records calls, so // no real pixel output is needed (happy-dom's canvas 2d context is stubbed). // ---------------------------------------------------------------------------
- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:265-269`: a recording 2d context: every draw call is logged, and the properties the // renderer sets (fillStyle, globalAlpha, font, ...) are plain settable fields. // measureText returns a fixed width so resize() can derive the font size. // `.canvas` points back at the canvas it was created from (the renderer reads // this.ctx.canvas in resize() and destroy()).
- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:296-298`: a fake canvas that stands in for an HTMLCanvasElement: it has settable // width/height and a getContext(kind) that returns a recording 2d context for // '2d' (null otherwise). The context's .canvas points back at this canvas.
- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:311-315`: a tiny, fully static field: a short phrase, no bitmap, no flicker. With // flickerCount: 0 the field never re-rolls, so the only changes come from // pointer/click, which the tests control. The renderer bakes its atlas into a // second canvas via document.createElement('canvas'); we patch that so it // returns a fake canvas (with a working getContext('2d')) too.

## render() primes lastTime for click()

- `src/lib/assets/ascii-renderer-src/tests/glyph-field.test.ts.txt:417`: field.render(0); // full redraw; also primes lastTime for click()
