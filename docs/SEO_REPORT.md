# SEO and domain report

Checked 30 November 2026 with live HTTP requests and the local build.

## Why search engines still show the old Swypro site

1. **Google has not re-crawled yet.** The new site went live on 29 November 2026. Search results update over days to weeks unless you ask Google to re-crawl.
2. **The old page addresses were broken.** Google's results still point to `/aboutus.html`, `/services.html` and `/contactus.html`, which returned 404 on the new site. **Fixed in this branch:** each now redirects to its new page (`/about/`, `/solutions/`, `/contact/`), which tells Google where the content moved.
3. **No sitemap has been submitted.** The site has a sitemap, but Google has not been told about it (see the steps below).
4. **`www.swypro.com` fails over HTTPS** with a certificate error, and **`http://swypro.com` is not redirected to HTTPS** (FOUNDER_DECISIONS D-05).

## Domain checks (live)

| URL | Result | Action |
|---|---|---|
| https://swypro.com/ | 200 ✅ | none |
| http://swypro.com/ | 200 (no redirect) ⚠️ | Tick **Enforce HTTPS** in GitHub → Settings → Pages |
| https://www.swypro.com/ | certificate error ❌ | DNS: `www` CNAME → `vikaschandra38.github.io`; wait for GitHub to issue the certificate |
| http://www.swypro.com/ | 301 → http://swypro.com/ | becomes HTTPS once the line above is fixed |
| /sitemap-index.xml, /robots.txt | 200 ✅ | none |
| /aboutus.html, /services.html, /contactus.html | 404 live → redirect in this branch | deploy this branch |

Canonical domain: **https://swypro.com/** (no `www`, trailing slash). Every page declares it with `<link rel="canonical">`.

## On-page checks (build)

- Unique `<title>` and meta description on every page (automated test).
- Canonical URLs, `en-CA` locale.
- **Open Graph and Twitter cards with a 1200×630 preview image** (`/og-image.png`). Added in this pass.
- Structured data: **Organization** (now with logo and image) on every page; **BreadcrumbList** on every page with breadcrumbs (added); WebSite, Service, FAQPage and Article where relevant.
- **JobPosting**: not used, because there are no real open roles (D-15).
- Sitemap (`@astrojs/sitemap`) excludes the 404 and thank-you pages; `robots.txt` points to it.
- Custom 404 page (HTTP 404).
- Internal linking: zero broken links (automated test); each expertise, industry and solution page links to related pages and to the right enquiry form.

## Duplicate content from animation

- The hero's rotating role word is hidden from screen readers; one sentence with all the roles is provided once for them.
- The technology ticker and the footer's large wordmark are decorative (`aria-hidden`).
- The mobile menu and desktop menu share links, but only one is displayed at a time, so assistive technology never meets both.
- The Talent Journey's mobile stage title is hidden from screen readers because the stage tabs already announce it.

## Google Search Console: reindexing steps

1. Go to https://search.google.com/search-console and add a **Domain** property for `swypro.com`.
2. Verify ownership by adding the TXT record Google shows to the DNS for swypro.com (at the DNS provider that hosts the A records `185.199.108–111.153`).
3. **Sitemaps** → submit `https://swypro.com/sitemap-index.xml`.
4. **URL inspection** → enter `https://swypro.com/` → **Request indexing**. Repeat for `/contact/`, `/solutions/`, `/expertise/`, `/careers/` and `/about/`.
5. Old results will update as Google follows the redirects. For an outdated snippet that lingers, use **Removals → Outdated content**.
6. Optional: do the same in Bing Webmaster Tools (it can import from Search Console).
