# Test report

Date: 29 November 2026 · Build: Astro 7.3.8 static · Browser: Google Chrome (local), Playwright 1.65

## Playwright: 165 passed, 0 failed

Run with `npm run build && npm test`.

| Suite | Checks |
|---|---|
| `site.spec.ts` | All 33 sitemap pages at 390, 820 and 1440 px: HTTP 200, **no console errors**, **no horizontal overflow**. Each page: exactly one `h1`, `main` landmark, primary nav, meta description, no `img` without `alt`. Unique titles and descriptions across the site. **No broken internal links** (every internal href requested). 404 served for unknown URLs. |
| `interactions.spec.ts` | Talent Journey: 5 tabs, arrow/End keys, panels show and hide, pause/play, next, "fictional" labelling, autoplay advances. Mega menu: click opens, Escape closes and returns focus. Mobile menu: opens, accordion, navigation. Expertise explorer keyboard tabs. Contact composer: preset from URL, validation alert, honest "does not send" note. Reduced motion: no hidden content, no autoplay. JavaScript disabled: all journey stages and explorer panels readable. |
| `screenshots.spec.ts` | Full-page screenshots of 7 key pages at 3 widths, saved to `tests/screenshots/` (git-ignored) |

## Lighthouse (mobile emulation, local production build)

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| `/` | 96 | 100 | 100 | 100 | 1.9 s | 0 |
| `/expertise/data-engineering/` | 99 | 100 | 100 | 100 | 1.7 s | 0.01 |
| `/contact/` | 99 | 100 | 100 | 100 | 1.7 s | 0.012 |

Fixed during the audit: low-contrast unlit words in the scroll-highlight statement; `aria-orientation` on a non-tablist element.

## Visual audit findings fixed

- Headline words laid out in a grid because of a class-name collision (`.split`), renamed to `.kinetic`.
- `[hidden]` overridden by `display: grid` showed all 8 expertise panels; a global `[hidden]` rule now wins.
- Rotating word reserved the widest word's width (large gap); the slot now glides to each word's width.
- Mobile hero discipline labels overlapped; hidden under 700 px.
- Mobile journey showed only stage numbers; a stage title line was added.
- Footer "Hire talent" button text was invisible (link colour override).

## Not covered / limitations

- Lighthouse was run locally, not on real devices or production hosting; scores vary by network and CPU.
- Automated accessibility checks cannot replace a manual screen-reader pass (NVDA/VoiceOver), which is recommended before launch.
- Safari and Firefox were not tested (only Chrome); cross-document view transitions are a progressive enhancement and are simply skipped where unsupported.
- The print stylesheet for the capability statement was checked visually in layout only; do a test print to PDF.
