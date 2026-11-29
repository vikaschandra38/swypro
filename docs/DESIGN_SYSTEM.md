# Design system

All tokens are CSS custom properties in `src/styles/global.css`; interior page patterns live in `src/styles/pages.css`. Components keep their own scoped styles.

## Design direction (Phase 2–3)

Three original directions were considered:

1. **Editorial Ledger** (selected): white pages, large serif headlines, hairline rules and numbered "ledger" rows, with obsidian sections for immersive moments. It is calm, expensive-feeling and highly readable, and its line-based components are cheap to render.
2. **Obsidian Studio:** a dark-first, cinematic site. It is dramatic, but weaker for enterprise trust and long reading, and harder to keep within AA contrast throughout.
3. **Signal Grid:** a monospace, terminal-inspired technical aesthetic. It is distinctive, but too "developer tool": it would suggest a software product, which the brief rules out.

Editorial Ledger won on premium feel, staffing relevance (it reads like a serious professional firm), usability and performance. Obsidian Studio's best idea, dark immersive bands, is kept for the Talent Journey, the MSP section and the footer.

## Tokens

- **Colour:** see BRAND_GUIDELINES.md. Derived tokens: `--c-muted #5B5B64` (6.6:1 on white, 6.0:1 on ivory), `--c-dark-muted #A8A8B2` (8.2:1 on obsidian), `--c-lavender-ink #B9B2DD` (accent on dark). `.section--dark` re-maps muted and line tokens automatically.
- **Type scale:** fluid `clamp()` steps from `--step--2` to `--step-6` (about 12px to 124px). Display classes: `.d-6` (hero), `.d-5` (page titles), `.d-4` (section titles), `.d-3`. UI classes: `.h-2`, `.h-1`, `.lede`, `.eyebrow`, `.mono-num`.
- **Space:** 4px base (`--s-1` to `--s-10`); sections use `--section` (72px to 160px fluid); gutters `--gutter`.
- **Grid:** max content width 1360px. Common layouts: `.split` (5/7), `.split--even`, `.split--wide-left` (7/5), `.block-head` (7/5 title and lede).
- **Shape:** 2px radius. Corners are almost square by design; only chips and round controls are rounded.
- **Depth:** two soft shadows (`--shadow-1`, `--shadow-2`), used sparingly.

## Components

| Component | Where | Notes |
|---|---|---|
| Buttons `.btn` + `--accent`, `--ghost`, `--light`, `--ghost-light`, `--sm` | everywhere | Fill wipes up from the bottom on hover; arrow nudges; 48px min height |
| Link `.link-arrow` | everywhere | Underline draws in |
| Chip `.chip` | stacks, interests | Hairline pill |
| Ledger `.ledger`, `.sol-row` | solutions, insights | Numbered rows; ivory wash on hover |
| Tiles `.tiles` / `.tile` | roles, themes | Hairline grid, no floating cards |
| Steps `.steps` | processes | Horizontal timeline whose line fills with scroll (`data-progress`) |
| Facts `.facts` | commitments | Definition rows |
| `.ticks` | lists | Indigo check marks |
| `.qa` | FAQ | Native `<details>` |
| `ReviewNote` | anywhere | Dashed lavender note, shown while `site.reviewMode` is true |
| `.placeholder` | missing content | Striped box with "content needed" tag |
| `PageHero`, `CtaBand`, `Breadcrumbs`, `Split`, `Glyph`, `IndustryArt`, `Wordmark` | `src/components` | |

## Iconography and illustration

Original 1.1–1.3px line drawings (`Glyph.astro` for eight disciplines and `IndustryArt.astro` for four sectors). Square caps, no fills. They draw themselves on reveal.
