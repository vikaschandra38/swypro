# Deployment

The live swypro.com is served by GitHub Pages from this repository.

## Build locally

```bash
npm install
npm run build      # outputs dist/, then adds CSP hashes to dist/_headers
npm run preview    # serves dist/ at http://localhost:4321
npm test           # Playwright (uses installed Google Chrome)
```

Requires Node 22+.

## Chosen setup: GitHub Pages via GitHub Actions (free, no DNS change)

swypro.com already points to GitHub Pages (185.199.108–111.153), so the new site keeps the same host:

1. **Repository owner, once:** Settings → Pages → Build and deployment → Source: **GitHub Actions**. The current site stays up until the next deployment.
2. Merge the redesign PR into `main`. `.github/workflows/deploy.yml` builds the site and publishes `dist/` (including `CNAME` = swypro.com).
3. Check the run under the Actions tab, then visit https://swypro.com.

**Rollback:** set the Pages source back to "Deploy from a branch: main / (root)" and revert the merge.

Limitation: GitHub Pages ignores `public/_headers`, so the CSP and security headers apply only if the site later moves to Cloudflare Pages.

## Alternative: Cloudflare Pages (free plan)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select this repository.
2. Build command `npm run build`; output directory `dist`; environment variable `NODE_VERSION=22`.
3. Deploy the `redesign/astro-site` branch first as a **preview** URL for review.
4. When approved: merge to `main`, set `main` as the production branch, add the custom domain `swypro.com` in Pages, and update DNS as Cloudflare instructs. Keep the existing email (MX) records untouched.
5. `public/_headers` is applied automatically (security headers and the CSP).

Check Cloudflare's current free-plan limits at the time of setup.

## Before launch checklist

- [ ] Founder items in CONTENT_INVENTORY.md resolved
- [ ] `reviewMode: false` in `src/data/site.ts`
- [ ] Legal pages approved; remove `noindex` and "Draft" banners in `src/layouts/Legal.astro`
- [ ] Insights articles approved and dated
- [ ] Test print of the supplier capability statement
- [ ] Manual screen-reader pass
- [ ] Preview deployment reviewed on real phones
