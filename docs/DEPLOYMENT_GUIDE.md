# Deployment guide

**This branch has not been deployed.** swypro.com is served by GitHub Pages from the `main` branch through `.github/workflows/deploy.yml`. Merging to `main` publishes the site within about two minutes.

## Local development

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/ (online form off unless PUBLIC_FORMS_MODE is set)
npm test               # Worker security tests + all browser tests (uses installed Google Chrome)
npm run audit:ui       # click-everything interaction audit (about 7 minutes)
npm run pdf            # regenerate public/swypro-supplier-capability.pdf (after npm run build)
npm run og             # regenerate public/og-image.png
```

Node 22.12 or newer is required; 22.23.4+ is needed to upgrade Astro (D-10).

## Form modes

Set in GitHub → **Settings → Secrets and variables → Actions → Variables** (repository owner):

| Variable | Values | Meaning |
|---|---|---|
| `FORMS_MODE` | `off` (default if unset) | No online form. The contact page shows email, phone, WhatsApp and "Write in Gmail / Outlook" links, and the assistant gives contact details. |
| | `test` | For development only: the forms work but send nothing. Never use it on swypro.com. |
| | `formsubmit` | Legacy relay through formsubmit.co (what the live site uses today). No server-side controls. |
| | `worker` | Swypro's own Worker (recommended). Also set `FORMS_ENDPOINT`. |
| `FORMS_ENDPOINT` | `https://<worker>.workers.dev/api/submit` | Worker URL, for `worker` mode |
| `TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key | Optional anti-spam widget, for `worker` mode |

Setting `FORMS_MODE` to `worker` or `formsubmit` brings the three enquiry forms back; nothing else needs to change.

## Forms Worker (recommended handler)

1. Create a free Cloudflare account. In `worker/`:
   ```bash
   npx wrangler login
   npx wrangler r2 bucket create swypro-attachments      # private; then uncomment [[r2_buckets]] in wrangler.toml
   npx wrangler secret put RESEND_API_KEY                 # from a Resend account with swypro.com verified
   npx wrangler secret put TURNSTILE_SECRET               # optional
   npx wrangler secret put SCAN_TOKEN                     # if the scanner needs one; also set SCAN_URL
   npx wrangler deploy
   ```
2. Keep `MODE = "test"` in `wrangler.toml` for a first deployment, and test from a preview of the site.
3. When D-01, D-04, D-06 and D-07 are approved: set `MODE = "live"`, redeploy the Worker, set the GitHub variables `FORMS_MODE=worker` and `FORMS_ENDPOINT`, and update the privacy policy's list of processors.
4. Send one clearly labelled test enquiry of each type and confirm each arrives at info@swypro.com.

## Deploying the website

1. Open a pull request from `feature/production-readiness` to `main` and review it.
2. Repository owner: set the `FORMS_MODE` variable as decided.
3. Merge. The workflow builds and deploys. Check **Actions** for a green run.
4. Verify https://swypro.com/, `/contact/`, the redirects (`/aboutus.html`) and the PDF download.

## Rollback

- **Content:** revert the merge commit on `main`; the workflow redeploys the previous version.
- **Forms:** remove `FORMS_MODE` (or set it to `off`) and re-run the workflow (Actions → Deploy to GitHub Pages → Run workflow).

## Domain (repository owner)

- Settings → Pages → tick **Enforce HTTPS**.
- DNS: `www` CNAME → `vikaschandra38.github.io`, keep the apex A records `185.199.108–111.153`, and keep the email (MX) records untouched.
- Then follow the Search Console steps in SEO_REPORT.md.
