# Production readiness checklist

✅ done in this branch · ⏳ needs a decision or an account (see FOUNDER_DECISIONS.md) · ❌ not done

## Content and claims
- ✅ No internal notes, placeholders or "to be confirmed" text in shipped HTML (automated test)
- ✅ No fictional people, clients, testimonials, metrics or job openings
- ✅ No claims of approved supplier status, licences, insurance or certifications
- ✅ Talent Journey clearly labelled as illustrative, with fictional data
- ✅ Careers empty state; no fake vacancies
- ⏳ Legal name and company facts confirmed (D-03)
- ⏳ Commercial and operational terms (D-09)
- ⏳ Leadership profiles (D-08): page removed until ready
- ⏳ Insights articles approved (D-11)

## Legal and compliance
- ⏳ Ontario recruiter / temporary help agency licensing confirmed (D-02)
- ⏳ Privacy Policy, Terms and Accessibility Statement reviewed by a lawyer; Privacy Officer named; retention periods set (D-04)
- ✅ Consent checkbox and privacy notice on every form

## Forms and data
- ✅ Separate employer, IT professional and partner forms with validation, loading, success and error states
- ✅ Test mode by default; nothing is sent until enabled
- ✅ Server-side handler built and tested (validation, rate limiting, spam protection, file verification, private storage, PII-free logs)
- ⏳ Approve live data collection and choose the mode (D-01)
- ⏳ Cloudflare and Resend accounts; deploy the Worker (D-06)
- ⏳ Malware scanner for attachments, or email-only résumés (D-07)
- ⏳ After switching to the Worker: update the privacy policy's list of processors

## Domain and SEO
- ⏳ Enforce HTTPS; fix the `www` certificate (D-05)
- ✅ Redirects for old URLs in search results
- ✅ Sitemap, robots.txt, canonical URLs, Open Graph image, structured data
- ⏳ Google Search Console verified and sitemap submitted (D-18)

## Quality
- ✅ 228 browser tests, 19 Worker tests, 431-interaction audit, 0 type errors
- ✅ Lighthouse (mobile, local): Performance 99–100, Accessibility 100, Best practices 100, SEO 100 on the pages re-measured after the font fix
- ⏳ Upgrade Node and Astro (D-10)
- ❌ Manual screen-reader pass and Safari/Firefox checks on real devices (recommended)
- ❌ One real end-to-end submission after D-01 (send a labelled test enquiry and confirm it arrives)

## Deployment
- ✅ Deploy workflow reads the `FORMS_MODE`, `FORMS_ENDPOINT` and `TURNSTILE_SITE_KEY` repository variables
- ⏳ Founder approval to deploy this branch to swypro.com
