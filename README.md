# Swypro website

The new swypro.com: a static Astro site for Swypro, a specialized IT recruitment firm in Canada.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm test         # Playwright tests (uses installed Google Chrome)
```

- Content lives in `src/data/` (company facts, navigation, expertise, industries, solutions).
- "For founder review" notes appear while `reviewMode` is `true` in `src/data/site.ts`.
- The previous site is preserved unchanged in `legacy/`.

Documentation in `docs/`: [Brand](docs/BRAND_GUIDELINES.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Motion](docs/MOTION_GUIDELINES.md) · [Architecture](docs/ARCHITECTURE.md) · [Content inventory](docs/CONTENT_INVENTORY.md) · [Asset licences](docs/ASSET_LICENSES.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Test report](docs/TEST_REPORT.md) · [Deployment](docs/DEPLOYMENT.md)
