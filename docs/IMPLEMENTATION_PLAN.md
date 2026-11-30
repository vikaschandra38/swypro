# Implementation plan and status

| Phase | Status | Notes |
|---|---|---|
| 1. Audit | Done | Legacy site: 4 static HTML pages, jQuery, OwlCarousel and AOS, formsubmit.co form, CNAME swypro.com (GitHub Pages). Content inventoried; legacy moved to `legacy/` on this branch only. |
| 2. Three directions | Done | Editorial Ledger, Obsidian Studio, Signal Grid (see DESIGN_SYSTEM.md) |
| 3. Selection | Done | Editorial Ledger with obsidian immersive bands |
| 4. Design system and motion | Done | Tokens, primitives, page kit, motion runtime |
| 5. Homepage and Talent Journey | Done | 10 sections plus the signature demo |
| 6. Remaining pages | Done | 34 pages |
| 7. Accessibility, SEO, performance | Done | See FUNCTIONAL_TEST_REPORT.md |
| 8. Playwright and screenshots | Done | 165 tests; screenshots at 390, 820 and 1440 px |
| 9. Visual audit | Done, first pass | Fixed: headline class collision, hidden panels overridden by CSS, rotator gap, mobile hero label overlap, missing mobile stage titles, invisible footer button text, faint chip borders, two contrast and ARIA findings |
| 10. Deployment-ready build | Done | `npm run build` produces `dist/`; not deployed |

## Reference sites

The reference websites (Mercury, Apple, Insight Global, TEKsystems, Procom) were **not browsed during this build.** Design decisions draw on general familiarity with their published styles, not on a fresh review. No code, layouts, illustrations or assets from them were copied. A side-by-side review with the founder is recommended before final polish.

## Suggested next iterations

1. Founder content pass (CONTENT_INVENTORY.md, "Needed from the founder").
2. Commissioned photography for About, Careers and Leadership.
3. Open-roles feed (LinkedIn jobs link or a free ATS embed).
4. French-language version if targeting Quebec or federal clients.
5. Deploy a preview to Cloudflare Pages for stakeholder review (DEPLOYMENT.md).
