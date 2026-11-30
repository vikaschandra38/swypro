# Website audit: production readiness pass

Date: 30 November 2026 · Branch: `feature/production-readiness` · Live site: https://swypro.com (not changed by this pass)

## Scope and method

- Repository, routes, components, configuration, dependencies and the GitHub Pages deployment were reviewed.
- The site was built and served locally, then **crawled in Chrome with Playwright**: every page was opened, every visible button clicked and every link checked (`tests/audit.spec.ts`). Results are in [audit/interaction-inventory.md](audit/interaction-inventory.md), with page, component, interaction, expected and actual behaviour, defect, severity and result for each item.
- The live domain was checked with real HTTP requests (HTTPS, `www`, redirects, old URLs).
- Form submissions were intercepted during testing. **No real emails were sent and no personal information was collected.**

## Before and after

| Severity | Issue found | Status |
|---|---|---|
| Critical | The live site collects personal information (contact form via FormSubmit) before privacy, security, storage and retention decisions are made | **Fixed in branch**: forms default to *test mode*; live delivery needs a deliberate setting (FOUNDER_DECISIONS D-01). The currently deployed site is unchanged until this branch is deployed. |
| Critical | Ontario recruiter / temporary help agency licensing not confirmed | **Blocker**: D-02 (cannot be solved in code) |
| High | `https://www.swypro.com` certificate error; `http://` not redirected to HTTPS | **Blocker for repository owner**: D-05 (GitHub Pages and DNS settings) |
| High | Old URLs still in Google (`/aboutus.html`, `/services.html`, `/contactus.html`) returned 404 | **Fixed**: redirect pages to /about/, /solutions/, /contact/ |
| High | Forms had no server-side validation, rate limiting, file verification or malware protection | **Fixed (not deployed)**: Cloudflare Worker in `worker/` with 19 passing security tests; live attachments refused until a scanner is chosen (D-07) |
| High | One generic contact form for every audience | **Fixed**: separate Hiring, IT professional and Partner/MSP forms with the fields in the brief |
| High | Privacy policy stated retention periods and response times that were never confirmed | **Fixed**: replaced with accurate general wording; specifics are D-04 |
| Medium | Internal "for founder review" notes existed in source code (hidden by a flag) | **Fixed**: deleted from source; moved to FOUNDER_DECISIONS.md; a test scans shipped HTML for internal wording |
| Medium | Supplier statement: no downloadable PDF, public readiness checklist, an implied claim about client references | **Fixed**: PDF download, consent / right-to-represent section, unverifiable wording removed |
| Medium | Talent Journey had no replay, reset or hands-on interaction | **Fixed**: Replay, Reset, clickable demo actions, selectable fictional candidates, onboarding progression |
| Medium | Header menu closed again if a mouse user hovered then clicked (found by the test suite) | **Fixed**, with a regression test |
| Medium | Layout shift on long pages while fonts load (CLS 0.172 on Privacy) | **Fixed**: preloaded fonts and size-matched fallbacks (CLS now 0) |
| Medium | No social preview image, no breadcrumb structured data, no Organization logo | **Fixed** |
| Medium | Astro moderate advisory | **Mitigated / deferred**: not exploitable on this site; upgrade needs Node 22.23.4+ (D-10) |
| Low | Careers had no designed empty state for job listings | **Fixed** |
| Low | Mobile: audience selector wrapped 2 + 1 with an empty cell | **Fixed** |
| Low | Industry pages did not pass context to the enquiry form | **Fixed**: topic carried through |
| Low | Missing home-screen icon | **Fixed** |

Interaction audit: **412 checks with 3 flagged** at the start; **431 checks with 0 failures** at the end. All three early flags were limitations of the first audit script (the controls worked), as documented in the inventory.

## Pages reviewed

Home, About, Our Approach, Careers, Contact (+ thank-you page), Solutions overview and 3 solutions, Expertise overview and 8 disciplines, 4 industries, MSP & VMS, Supplier Capability, Partner with Swypro, Insights and 2 articles, FAQ, Privacy, Terms, Accessibility, 404. The **Leadership** page was removed until real profiles exist (D-08).

## Unresolved blockers

See [FOUNDER_DECISIONS.md](FOUNDER_DECISIONS.md). Before relying on the site for live recruitment: **D-01** (approve data collection), **D-02** (licensing), **D-04** (legal review), **D-05** (HTTPS and `www`), and **D-07** if résumé uploads should be accepted online.
