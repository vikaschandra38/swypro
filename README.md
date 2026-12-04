# Swypro website

The new swypro.com: a static Astro site for Swypro, a specialized IT recruitment firm in Canada.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm test         # Worker security tests + browser tests (uses installed Google Chrome)
```

- Content lives in `src/data/` (company facts, navigation, expertise, industries, solutions).
- The previous site is preserved unchanged in `legacy/`.

Start here: [Founder decisions and blockers](docs/FOUNDER_DECISIONS.md) · [Production readiness checklist](docs/PRODUCTION_READINESS_CHECKLIST.md) · [Deployment guide](docs/DEPLOYMENT_GUIDE.md)

Reports: [Website audit](docs/WEBSITE_AUDIT.md) · [Interaction inventory](docs/audit/interaction-inventory.md) · [Functional test report](docs/FUNCTIONAL_TEST_REPORT.md) · [SEO](docs/SEO_REPORT.md) · [Security and privacy](docs/SECURITY_AND_PRIVACY_REPORT.md)

Design: [Brand](docs/BRAND_GUIDELINES.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Motion](docs/MOTION_GUIDELINES.md) · [Architecture](docs/ARCHITECTURE.md) · [Content inventory](docs/CONTENT_INVENTORY.md) · [Asset licences](docs/ASSET_LICENSES.md) · [Implementation plan](docs/IMPLEMENTATION_PLAN.md)

Forms: the online form is **off** (contact details are shown instead) unless `PUBLIC_FORMS_MODE` is set at build time. See the deployment guide.
