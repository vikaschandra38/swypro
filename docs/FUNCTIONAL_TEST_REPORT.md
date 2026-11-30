# Functional test report

Date: 30 November 2026 · Build: Astro 7.3.8 static · Browser: Google Chrome (local) via Playwright 1.65 · Node 22.17

All results below were produced by running the tests, not by reading the code.

## Summary

| Suite | Command | Result |
|---|---|---|
| Form handler security tests (Cloudflare Worker) | `npm run test:worker` | **19 passed, 0 failed** |
| Browser tests (all specs except the audit) | `npm run test:e2e` | **228 passed, 0 failed** |
| Interaction audit (every page, link and button) | `npm run audit:ui` | **431 checks, 0 failures** |
| Type check | `npx astro check` | **0 errors, 0 warnings, 0 hints** |
| Dependency audit | `npm audit` | 1 moderate (Astro, not exploitable here; see FOUNDER_DECISIONS D-10) |
| Secret scan (source, public files, build, Worker, workflows) | `grep` patterns for keys and tokens | **No secrets found** |

## What the browser tests cover

**Every page** (from the sitemap) at 390 px, 820 px and 1440 px: HTTP 200, no console errors, no horizontal scrolling, one `h1`, landmarks, meta description, image alt text. Unique titles and descriptions. No broken internal links. 404 page served for unknown URLs. Old URLs redirect.

**No unfinished content**: shipped HTML is scanned for internal notes, "TODO", "to be confirmed", "draft" markers and placeholders. No button-style link uses `mailto:`.

**Calls to action** (10 journeys): partner, supplier team, résumé (home and careers), hiring, IT professional, expertise, solution, industry and supplier-documents buttons each reach the right form with the right audience and context pre-filled (specialization, engagement type, partnership type or topic). Supplier statement: the PDF downloads and Print opens the print dialog.

**Contact form**:
- Audience switching shows only that audience's fields.
- Test mode is labelled and sends nothing.
- Required-field errors for every audience, with focus moving to the first error.
- Invalid email, phone and URL; too-short requirements; errors clear when fixed.
- Employer enquiry with an optional job description; IT professional with a required résumé; partner enquiry.
- Wrong file type and files over 5 MB rejected.
- Server responses: rate limited (429), server error (500) and network failure are shown honestly, never as success.
- Double-click sends once; spam-trap submissions are ignored; works by keyboard; "Send another" resets the form.

**Website assistant**: open and close, focus handling, Escape; available on inner pages; 14 question types; quick replies; user text shown as text, never run as HTML; message flow with name and email validation; delivery success, test mode, delivery failure and cancel; fits a phone screen.

**Talent Journey**: keyboard tab navigation, autoplay, pause and play, previous and next, Replay, Reset, Confirm intake, filters, candidate selection, Add to shortlist, Share shortlist, onboarding progression to day one. Demo interactions make no network requests. Reduced motion: no hidden content, no autoplay. JavaScript off: all stages readable.

**Navigation**: mega menu by click and Escape; hover then click keeps the menu open (regression test for a bug found in this pass); mobile menu; expertise explorer keyboard tabs.

## Form handler (Worker) tests

Test mode sends nothing · other origins refused (403) · preflight only for swypro.com · unknown paths and methods refused · server-side validation of every field and allowed value · unknown enquiry type rejected · over-long input rejected · honeypot ignored silently · rate limit (6th message in 10 minutes from one IP refused; others unaffected) · Cloudflare rate-limit binding honoured · résumé required for professionals · files verified by real content (a renamed executable or a `.docx` renamed to `.pdf` is rejected) · wrong extension and oversize rejected · Turnstile enforced when configured · live attachments refused without a malware scanner · infected files rejected · clean files stored privately, email HTML escaped, **no personal information in logs** · delivery failure reported (502) · missing configuration fails safely (503).

## Lighthouse (mobile emulation, local production build)

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 | 2.0 s | 0 |
| `/contact/` | 99 | 100 | 100 | 100 | 1.8 s | 0.003 |
| `/about/` | 100 | 100 | 100 | 100 | 1.7 s | 0 |
| `/legal/privacy/` | 100 | 100 | 100 | 100 | 1.7 s | 0 |
| `/expertise/data-engineering/` | 99 | 100 | 100 | 100 | 1.8 s | 0.01 |
| `/partnerships/supplier-capability/` | 99 | 100 | 100 | 100 | 1.8 s | 0.012 |
| `/careers/` | 99 | 100 | 100 | 100 | 1.8 s | 0.023 |

The last three rows were measured before the font fix (scores 99/100/100/100), the others after. Before the fix, `/legal/privacy/` scored Performance 91 with CLS 0.172.

## Screenshots

`tests/screenshots/` (generated, not committed): 10 key pages at mobile, tablet and desktop widths, the three contact forms on desktop and mobile, and the assistant on desktop and mobile. Regenerate with `npx playwright test tests/screenshots.spec.ts`.

## Not covered

- Real email delivery: deliberately not tested (no live submissions were allowed).
- The Worker running on Cloudflare itself: tested with Node's test runner against the same code, not deployed.
- Safari and Firefox; real phones; manual screen-reader passes (NVDA/VoiceOver). Recommended before launch.
- Lighthouse on the real host: local results only.
