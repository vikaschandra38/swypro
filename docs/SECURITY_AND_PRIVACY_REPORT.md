# Security and privacy report

## Architecture today

- **Hosting:** GitHub Pages serving static HTML. There is no server, database or login.
- **Forms:** chosen at build time (`PUBLIC_FORMS_MODE`):
  - `test` (default in this branch): nothing leaves the browser. The form and assistant say so plainly.
  - `formsubmit`: what the live site uses today. Messages and attachments go through formsubmit.co, a third party, to info@swypro.com. There is no server-side validation, rate limiting or file checking under our control.
  - `worker` (**recommended**): Swypro's own Cloudflare Worker (`worker/`) on Cloudflare's free tier.

## Recommendation: the Swypro forms Worker

A lightweight serverless handler, not new infrastructure to run. Controls (each covered by a test in `worker/test/worker.test.mjs`):

| Control | Implementation |
|---|---|
| Origin restriction | Only `https://swypro.com` (and `www`) may submit; other origins get 403 |
| Server-side validation | The same rules as the browser (`src/shared/form-schema.js`): required fields, lengths, allowed values, email, phone and URL formats |
| Sanitization | Control characters stripped, whitespace normalized, HTML escaped in the email to the team |
| Rate limiting | Cloudflare rate-limit binding when configured; in-memory fallback (5 per 10 minutes per IP) |
| Spam protection | Honeypot field (silently dropped) and optional Cloudflare Turnstile (free) |
| File size and type | 5 MB maximum; `.pdf`, `.doc`, `.docx` only |
| File-type verification | Checks the file's real signature (`%PDF-`, ZIP for DOCX, OLE2 for DOC); a renamed file is rejected |
| Malware scanning | `SCAN_URL` hook. **Without a scanner, live attachments are refused** and people are asked to email the file (D-07) |
| Restricted storage | Files go to a private Cloudflare R2 bucket (no public URL); the email to the team carries only a reference |
| Safe errors | Generic messages to visitors; no stack traces |
| No personal data in logs | Logs contain only an id, the enquiry kind and an outcome code (tested) |
| Secrets | Delivery key, Turnstile secret and scanner token are Worker secrets (`wrangler secret put`), never in the repository |

## Website security

- **Content-Security-Policy** (`public/_headers`): `script-src 'self'` plus the SHA-256 hashes of Astro's small inline scripts. `connect-src` and `form-action` allow only the form service configured for that build. Also HSTS, nosniff, frame denial, a strict referrer policy, Permissions-Policy and COOP.
  - ⚠️ **GitHub Pages ignores `_headers`.** These headers take effect only on Cloudflare Pages or Netlify. On GitHub Pages, HTTPS (once enforced, D-05) is the main protection.
- No third-party scripts, analytics, trackers or cookies. Turnstile loads only in `worker` mode when configured.
- User-entered text in the assistant is rendered as text, never HTML (tested with an injection attempt).
- Secret scan of source, public files, build output, Worker and workflows: **none found**.
- `npm audit`: 1 moderate advisory in Astro (dynamic tag names built from user input). **Not exploitable here**: no tag names come from user input, and the static build doesn't use the affected Node adapter. Fix with Astro ≥ 7.4.7, which needs Node 22.23.4+ (D-10).

## Privacy

- Every form has a consent checkbox linking to the privacy policy; the IT professional form has an extra plain-language notice about how résumés are used.
- Candidates are never submitted to employers without consent for the specific role (stated on the site and in the supplier statement).
- The privacy policy names the current processors (FormSubmit, the email provider, GitHub Pages). **When switching to the Worker, update the policy** to name Cloudflare (Worker, R2, Turnstile) and Resend, and their storage outside Canada.
- Retention: the policy states general principles only. Specific periods are a founder/legal decision (D-04).
- Legal pages have **not** been reviewed by a lawyer (D-04). They should not be treated as approved until they are.

## Residual risks

1. The **live site already sends personal information through FormSubmit** (since 29 Nov 2026). Deploying this branch switches forms to test mode until D-01 is decided.
2. No malware scanning for attachments in `formsubmit` mode.
3. Security headers are not active on GitHub Pages.
4. HTTPS is not enforced, and `www` has no valid certificate (D-05).
