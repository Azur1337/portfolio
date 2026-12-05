# text splitter decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Layout-driven text splitting via Range APIs

- `packages/text-splitter/src/index.ts:1-10`: Split an element's text into the lines, words and chars the browser actually // rendered, and wrap each one in a span you can animate. // // It reads the line breaks off the layout with Range.getClientRects() instead // of guessing them, then cuts the DOM at those points with // Range.extractContents(). The line units are inserted where the text was // (not appended to the target), and the pieces are re-collected after each // cut, so the offsets stay valid as the text nodes shorten. So whatever // wrapped the text (a <br>, text-wrap: balance, hyphenation, a float, a // scaled ancestor) comes out the way it was painted.

## Unit nesting invariant

- `packages/text-splitter/src/index.ts:15`: which units to make. words and chars always live inside lines

## Intl.Segmenter with plain fallback

- `packages/text-splitter/src/index.ts:34-36`: Intl.Segmenter where we can get it, so grapheme clusters (emoji, combining // marks) and scripts without spaces come out right. Falls back to plain // splitting otherwise.

## Break offsets mark line starts

- `packages/text-splitter/src/index.ts:103-104`: where the browser wrapped the text, as global character offsets. each break // is the index of the first character of a new line.

## Skip newline runs at breaks

- `packages/text-splitter/src/index.ts:112-114`: char i starts a new line. a newline character's rect can sit on // the new line, so skip past any run of them: the break is the // first visible character of the line

## Marker span as insertion anchor

- `packages/text-splitter/src/index.ts:155-157`: a marker at the first text position. the line units are inserted before // it, so they sit where the text was (inside the same element, inheriting // its styles) instead of being appended to the target

## Self-exclusion via data-split-line

- `packages/text-splitter/src/index.ts:161`: the line units carry this, so the re-collected pieces skip them

## Offset re-basing after extraction

- `packages/text-splitter/src/index.ts:174-175`: the previous lines are already out of the target, so this line's // content is the first (to - from) characters of the remaining text

## Re-collect pieces after each cut

- `packages/text-splitter/src/index.ts:201-202`: the extraction shortened the text nodes: re-collect so the next // line's range is computed off the current DOM

## Split-line marker lifecycle

- `packages/text-splitter/src/index.ts:207`: the line units no longer need the re-collection marker

## Empty holder cleanup keeps <br>

- `packages/text-splitter/src/index.ts:209-210`: the text nodes are gone; drop the elements that held them if they are // now empty (elements with remaining content, or a <br>, are kept)
