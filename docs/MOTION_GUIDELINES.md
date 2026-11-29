# Motion guidelines

Motion explains, sequences and rewards attention. It never decorates for its own sake, hijacks scrolling or replaces the cursor.

## Runtime

- `src/scripts/motion.ts`: one dependency-free module, about 4 KB minified, loaded on every page.
- `src/scripts/nav.ts`: menus and header.
- `src/scripts/journey.ts`: Talent Journey.
- **GSAP was evaluated.** It is now free to use, including ScrollTrigger, under GSAP's standard no-charge licence, but it is not needed. IntersectionObserver, CSS transitions, the Web Animations API and one rAF scroll loop cover every effect at a fraction of the weight. If future pinning or scrubbed timelines need it, add it only to the pages that use it.

## Easing and timing

- `--ease-out: cubic-bezier(.16,1,.3,1)` for almost everything (fast start, long, soft landing).
- `--ease-in-out` for line drawing and the journey pointer.
- Durations: 160 ms (feedback), 320 ms (hover), 700 ms (reveals), 1100 ms (kinetic type). Stagger 55–70 ms.

## Inventory (each with a purpose)

| # | Effect | Where | Purpose |
|---|---|---|---|
| 1 | Scroll-linked word highlight | Home "Why focus matters" | Pace a key statement as it is read |
| 2 | Masked word rise (`Split`) | All headlines | Kinetic typography; establishes hierarchy on arrival |
| 3 | Rotating role word | Hero | Shows the range of disciplines in one line |
| 4 | Staggered reveals `[data-reveal]` | Lists, tiles, rows | Reading order, not decoration |
| 5 | Talent Journey | Home | Signature process demonstration (below) |
| 6 | Pointer-responsive orbit | Hero | Gentle depth; layers move at 3 rates |
| 7 | Magnetic buttons `[data-magnetic]` | Primary CTAs | Affordance on fine pointers only |
| 8 | Mega menus | Header | Clip reveal plus staggered links; hover intent 120 ms open, 220 ms close |
| 9 | Line-art drawing `[data-draw]` | Glyphs, industry art | Illustrations build like a sketch |
| 10 | Sticky storytelling | Home "Why", Approach page | Heading stays while points pass; progress line fills |
| 11 | Timelines `[data-progress]` | Steps on interior pages | Shows progress through a process |
| 12 | Cross-document view transitions | All navigation | Subtle fade and lift between pages (CSS only) |
| 13 | Hover states | Rows, cards, links | Wipes and underlines that confirm targets |
| 14 | Ticker | Hero base | Kinetic list of technologies; pauses on hover |
| 15 | Footer wordmark rise | Footer | A quiet ending |
| 16 | Header hide and reveal | Scroll | More room to read; returns on scroll up or focus |

## Talent Journey

Five stages, each a timeline of steps (`s1…sN` classes on the panel) and simulated pointer moves (WAAPI). Autoplay starts only when the section is 35% visible, and pauses when it is off-screen or the tab is hidden. Controls: tabs (arrow keys, Home, End), previous, next and play/pause. Manual changes are announced through a polite live region. Pausing settles the current stage in its complete state.

## Accessibility rules

- `prefers-reduced-motion: reduce`: every hidden state is skipped (CSS media query), the journey does not autoplay and shows final states, the ticker, orbit and float animations stop, and view transitions are disabled.
- Without JavaScript, all content is visible: hidden states apply only under `.js`, and journey panels and explorer panels stack.
- No motion conveys information that is not also in text.
- Transforms and opacity only, so the compositor handles the animation; no layout-triggering animation in loops.
