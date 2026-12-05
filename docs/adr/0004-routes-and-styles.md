# routes and styles decisions

Status: accepted

Decision records moved out of inline code comments during the comment
review (see `.agents/skills/delete-comment`). Grouped by module; each
bullet keeps the original code location and the recorded rationale.

## Upheaval bitmap font for hero name

- `src/routes/layout.css:21-22`: Upheaval: a 20px bitmap pixel font (by énigma, 100% free) used for the hero name. Designed at 20px; it stays crisp at whole multiples of 20.

## font-display swap for hero LCP font

- `src/routes/layout.css:26-28`: swap, not block: this is the hero name (the LCP element), and a block period held LCP until the font resolved. The preload in app.html keeps the fallback-flash window tiny

## 1px spacing base matches reference utilities

- `src/routes/layout.css:39`: the site's 1px spacing base: px-16 = 16px, gap-64 = 64px, ...

## Numeric radius tokens required for rounded-N

- `src/routes/layout.css:42-43`: Numeric radius scale (the site's rounded-2 / rounded-4 / rounded-8 utilities). Without these, rounded-N generates no CSS and corners render square.

## Status color keeps reference orange #ff9100

- `src/routes/layout.css:56`: live-status orange (nav dot, CTA dots): the reference's original #ff9100

## Fluid type scale in @theme for utilities

- `src/routes/layout.css:59-60`: Fluid type scale (the site's exact clamp() definitions). In @theme so Tailwind generates the text-headline-10 / text-body-20 / ... utilities.

## Split @theme (utilities) from :root (vars)

- `src/routes/layout.css:113-114`: Fluid scale inputs + code/transition tokens. (--spacing and the type scale live in @theme above, so Tailwind generates the spacing and text utilities.)

## Busy cursor during transition matches reference

- `src/routes/layout.css:139-140`: While the ascii curtain covers the screen, navigation is in flight: show the busy cursor everywhere, like the reference's html[data-vt-loading] lock.

## Global chrome animations with motion-reduce opt-out

- `src/routes/layout.css:146-148`: Shared terminal-chrome animations (the nav's "new" dot, the hero CTA's status dot, and the status-bar cursor). Global so any component can use them; `motion-reduce:hidden` / `motion-reduce:animate-none` opt out.

## Hero scroll cue uses stepped hard-jump animation

- `src/routes/layout.css:170-172`: Hero scroll cue: the 24px cube steps down through 6 lines (8px pitch) with hard jumps - no tweening between positions. Each step's top edge lands on the next line; the 6th step holds, then it snaps back to the top.

## Selection highlight uses currentColor per text

- `src/routes/layout.css:211-213`: Selected text becomes a solid block in its own color: `currentColor` resolves to the text's computed color, so dark-grey text selects with a dark-grey highlight, ink with ink, etc.

## Lenis requires scroll-behavior auto override

- `src/routes/layout.css:219-220`: Lenis smooth scroll (see SmoothScroll.svelte). Required so the smoothed scroll isn't fought by the browser's own scroll-behavior.

## Blog post shell narrower than index

- `src/routes/blog/+layout.svelte:13-14`: posts read as a narrower sheet than the index; the shell (back row, // dividers) matches so nothing sticks out past the content

## Ticket notches mimic punch holes via page-bg

- `src/routes/blog/+page.svelte:53`: punched notches on the perforation, index page dark bg shows through

## TOC rail appears at 1500px when gutter fits

- `src/routes/blog/[slug]/+page.svelte:125-127`: Contents rail: sits in the left gutter of the centered column, sticky while the post scrolls, starting at the title. Only shown once the gutter (228px per side) fits next to the 1040px column.
