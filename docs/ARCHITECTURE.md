# Architecture

## Stack

- **Astro 7** with `output: 'static'`. Pages are pre-rendered HTML; there is no server, database, authentication or admin.
- **TypeScript** for data and scripts.
- **CSS custom properties** for tokens; scoped component styles. Tailwind was considered and not used: the design system is small and token-driven, and plain CSS keeps the markup readable for future editors.
- **No UI framework and no hydration.** Interactive pieces are small vanilla modules that Astro bundles.
- **Fonts:** Fontsource packages (self-hosted woff2, latin subsets served on demand via `unicode-range`).
- **Testing:** Playwright using the locally installed Google Chrome (`channel: 'chrome'`).

## Structure

```
src/
  data/         site.ts (verified facts, nav), expertise.ts, industries.ts, solutions.ts
  layouts/      Base.astro (head, SEO, JSON-LD, header/footer), Article.astro, Legal.astro
  components/   Header, Footer, Wordmark, Split, PageHero, CtaBand, TalentJourney,
                Glyph, IndustryArt, ReviewNote, Breadcrumbs, Arrow
  scripts/      motion.ts, nav.ts, journey.ts
  styles/       global.css (tokens, primitives, motion), pages.css (page kit)
  pages/        33 routes plus 404 (expertise, industries and solutions are generated from data)
public/         favicon.svg, robots.txt, _headers (security headers)
scripts/        csp-hashes.mjs (post-build: hashes inline scripts into the CSP)
tests/          Playwright specs, screenshots/ (generated, git-ignored)
legacy/         The previous static site, untouched, for reference
docs/           Project documentation
```

## Content model

Discipline, industry and solution pages are generated from `src/data/*.ts`, so copy changes happen in one place. Each entry has unique, substantive content (roles, stack, evaluation, themes, considerations). There are no thin duplicate pages.

`site.reviewMode` toggles every "For founder review" note. Set it to `false` before launch.

## SEO

- Unique `<title>` and meta description per page (tested).
- Canonical URLs, Open Graph and `en-CA` locale.
- JSON-LD: Organization (verified details only) on every page; WebSite, Service, FAQPage and Article where relevant.
- `@astrojs/sitemap` generates `sitemap-index.xml`; `robots.txt` references it. Legal drafts and 404 are `noindex`.

## Security

`public/_headers` (Cloudflare Pages / Netlify format): HSTS, nosniff, frame denial, a strict referrer policy, Permissions-Policy, COOP and a Content-Security-Policy with `script-src 'self'` plus SHA-256 hashes of Astro's small inline scripts, added automatically by `scripts/csp-hashes.mjs` after each build. There are no third-party scripts, analytics or cookies.

## Forms and assistant without a backend

- **Contact form** (`/contact/`): validated in the browser, then sent with `fetch` to FormSubmit (free), which emails info@swypro.com. Success is shown only when FormSubmit confirms delivery; failures show an honest error with a fallback email link. Supports an optional résumé (PDF or Word, up to 5 MB), a honeypot spam trap and a consent checkbox. Without JavaScript the form posts directly to FormSubmit and returns to `/contact/thanks/`.
- **Swypro Assistant** (every page): a free, client-side assistant (`src/scripts/assistant.ts`). It answers from the content published on this site using keyword matching, links to the right page or form, and can take a message that is delivered through the same FormSubmit endpoint. It does not use a paid AI model. Upgrading it to a generative model would need a paid API and a small serverless proxy to keep the key secret.
- The endpoint lives in `site.form` in `src/data/site.ts`. Shared delivery code: `src/scripts/send.ts`.
