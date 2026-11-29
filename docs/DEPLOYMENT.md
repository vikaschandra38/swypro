# Deployment

**Nothing has been deployed.** The live swypro.com site is still served from the `main` branch's legacy files. Do not change DNS or merge to `main` without founder approval.

## Build locally

```bash
npm install
npm run build      # outputs dist/, then adds CSP hashes to dist/_headers
npm run preview    # serves dist/ at http://localhost:4321
npm test           # Playwright (uses installed Google Chrome)
```

Requires Node 22+.

## Recommended: Cloudflare Pages (free plan)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → select this repository.
2. Build command `npm run build`; output directory `dist`; environment variable `NODE_VERSION=22`.
3. Deploy the `redesign/astro-site` branch first as a **preview** URL for review.
4. When approved: merge to `main`, set `main` as the production branch, add the custom domain `swypro.com` in Pages, and update DNS as Cloudflare instructs. Keep the existing email (MX) records untouched.
5. `public/_headers` is applied automatically (security headers and the CSP).

Check Cloudflare's current free-plan limits at the time of setup.

## Alternative: GitHub Pages (current host)

GitHub Pages does not read `_headers`, so the CSP and security headers would not apply. If you stay on GitHub Pages, deploy with the official Astro GitHub Action (`withastro/action`), keep `public/CNAME` containing `swypro.com`, and accept the weaker header setup.

## Before launch checklist

- [ ] Founder items in CONTENT_INVENTORY.md resolved
- [ ] `reviewMode: false` in `src/data/site.ts`
- [ ] Legal pages approved; remove `noindex` and "Draft" banners in `src/layouts/Legal.astro`
- [ ] Insights articles approved and dated
- [ ] Test print of the supplier capability statement
- [ ] Manual screen-reader pass
- [ ] Preview deployment reviewed on real phones
