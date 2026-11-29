# Swypro brand guidelines

Status: proposed, for founder review.

## Positioning

Swypro is a specialized, technology-only recruitment firm for enterprise IT teams in Canada, growing across North America.

- **Promise:** technology talent, chosen with an engineer's eye.
- **Personality:** calm, expert, candid, precise. We sound like a senior technologist, not a sales deck.
- **Proof, not superlatives:** we describe our process and commitments. We never claim clients, placements, rankings, approvals or certifications we cannot evidence.

## Wordmark

`Swypro` set in Instrument Serif, tight tracking (−0.02em), followed by a small square "full stop" in royal indigo. The square is the brand's signature detail: it reads as a cursor, a pixel, a decision made.

- Component: `src/components/Wordmark.astro` (sizes sm, md, lg, xl; tones ink, light).
- On dark backgrounds the square uses lavender (`#B9B2DD`).
- Favicon: an "S" stroke with the indigo square (`public/favicon.svg`).
- Replaces the legacy green badge-and-chart logo (`legacy/images/logo-no-background.png`). **Founder decision needed** before launch, including whether to register the mark.

## Colour

| Token | Hex | Use |
|---|---|---|
| Pure white | `#FFFFFF` | Primary background |
| Obsidian black | `#111113` | Text, immersive sections, primary buttons |
| Warm ivory | `#F5F3EF` | Alternate sections, panels |
| Royal indigo | `#5146A6` | Restrained accent: emphasis words, key actions, focus rings |
| Soft lavender | `#D9D5E8` | Selection, accents on dark |
| Graphite grey | `#74747D` | Decorative only (fails AA for small text on ivory) |

Ratio guide: about 80% white and ivory, 15% obsidian, and under 5% indigo. Indigo appears at most once or twice per viewport.

## Typography

| Role | Typeface | Licence |
|---|---|---|
| Display and editorial headlines | Instrument Serif (regular and italic) | SIL OFL 1.1 |
| Interface, navigation, body | Inter (variable) | SIL OFL 1.1 |

Evaluated and not chosen: **Newsreader** (beautiful but too bookish at display sizes; a good alternative for long-form insights), **Manrope** (too geometric next to the serif). Both fonts are self-hosted through Fontsource. No requests go to Google.

Italic serif is the emphasis voice: one or two words per headline, often in indigo.

## Voice

- Plain Canadian English: "organization", "résumé", "program".
- Short declaratives. Avoid "revolutionize", "synergy", "world-class", "best-in-class", "cutting-edge" and "unlock".
- Address the reader as "you". Speak as "we".
- Use "illustrative" and "intended" honestly wherever something is a demonstration or a plan.

## Imagery

No photography ships in this build (see ASSET_LICENSES.md). The visual language is typography, hairlines and original line drawings. When photography is added, follow this direction: warm natural light, real technologists at work, architecture and materials. Avoid handshakes and floating dashboards.
