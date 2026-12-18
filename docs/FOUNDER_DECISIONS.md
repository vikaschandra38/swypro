# Founder decisions and open blockers

This file is **private project documentation** (it lives in the repository, not on the website). It collects every decision that only Swypro's founders, legal counsel or the repository owner can make. Nothing here was invented to fill gaps on the website; where information is missing, the website says less rather than guessing.

Status legend: 🔴 blocker before relying on that feature · 🟠 needed soon · 🟢 optional.

| ID | Decision | Why it matters | Status | Where it affects the site |
|---|---|---|---|---|
| D-01 | **Approve live collection of personal information** (enquiries, résumés, job descriptions) and choose how it is delivered | The site handles personal information. Privacy, security, storage and retention decisions (D-04, D-06, D-07) should be settled first. **Note:** the currently deployed site (main branch, since 29 Nov 2026) already sends contact-form messages through FormSubmit. From 4 to 17 December 2026 the form was off. **On 17 December 2026 the founder asked for the form to work again: it sends through FormSubmit to info@swypro.com** (no new accounts needed). Moving to the Cloudflare Worker later remains the recommended upgrade (D-06). | 🟢 | Contact form, assistant. GitHub repository variable `FORMS_MODE` = `off` / `formsubmit` / `worker` |
| D-02 | **Ontario recruiter and temporary help agency licensing** | Ontario's *Employment Standards Act, 2000* requires temporary help agencies and recruiters to hold a licence from the Ministry of Labour, Immigration, Training and Skills Development (requirement in force since July 1, 2024). Confirm with the Ministry or legal counsel whether Swypro's contract staffing and recruitment activities require a licence, and obtain it before operating. Decide whether to display licence numbers. | 🔴 | Solutions pages, supplier statement, footer |
| D-03 | **Registered legal name and company facts** | Footer and legal pages say "Swypro Inc."; the old site said "SWIPRO INC."; LinkedIn shows "Swypro" (founded 2021). Confirm the registered name, founding year and registration numbers. | 🟠 | Footer, legal pages, supplier statement, structured data |
| D-04 | **Legal review of Privacy Policy, Terms of Use and Accessibility Statement** | They are written for PIPEDA and AODA but have not been reviewed by a lawyer. Also: name the Privacy Officer, set retention periods (the site now says "only as long as needed" instead of specific periods), name the email provider, and define a breach-response procedure. | 🔴 | /legal/* |
| D-05 | **Domain configuration (repository owner)** | `http://swypro.com` is not redirected to HTTPS, and `https://www.swypro.com` fails with a certificate error. In GitHub → Settings → Pages: tick **Enforce HTTPS**. In DNS: make `www` a CNAME to `vikaschandra38.github.io`, then wait for GitHub to issue the certificate. Consider giving `Sathya-Swy` admin access. | 🔴 | Whole site, SEO |
| D-06 | **Form infrastructure accounts** | The recommended handler (`worker/`) needs free accounts: Cloudflare (Worker, R2 private storage, Turnstile anti-spam) and Resend (email delivery, with swypro.com verified via DNS SPF/DKIM). Confirm who owns these accounts. | 🟠 | Forms in `worker` mode |
| D-07 | **Malware scanning for uploaded files** | No free, reliable scanning service is configured. Until one is chosen (`SCAN_URL`), the Worker refuses attachments in live mode and asks people to email files instead. Alternative decision: accept résumés by email only. | 🔴 for live uploads | Résumé and job-description uploads |
| D-08 | **Leadership profiles** | The placeholder Leadership page was removed from the site. Provide names, titles, short bios, LinkedIn links and professional photos (with consent) to restore it. | 🟢 | /leadership/ (removed) |
| D-09 | **Commercial and operational terms** | Fees, replacement guarantees, contract-to-hire conversion fees, contractor employment model (employee or incorporated), payroll, and insurance (general liability, professional/E&O, cyber), WSIB. The site does not state any of these. | 🟠 | Solutions pages, supplier statement |
| D-10 | **Upgrade Node.js and Astro** | Astro has a moderate advisory (GHSA-mh32-jxcr-mh9f), fixed in Astro 7.4.7+, which needs Node.js 22.23.4+. This computer has Node 22.17, so the site stays on Astro 7.3.8 for now. The advisory affects tag names built from user input, which this site never does. Upgrade both together. | 🟠 | Build tooling |
| D-11 | **Insights articles** | Two articles were written for launch. Approve, edit or remove them, and confirm publication dates. | 🟢 | /insights/ |
| D-12 | **Chat** | The automated assistant was replaced on 16 Dec 2026 by a WhatsApp button that reaches a person (+1 647-873-5246). Make sure someone answers WhatsApp promptly. | 🟢 | WhatsApp button on every page |
| D-13 | **Analytics** | None installed. If wanted, a cookieless option (for example Cloudflare Web Analytics, free) and a privacy policy update. | 🟢 | Whole site |
| D-14 | **Consultation booking** | Not implemented. Choose a booking tool (for example a free Calendly plan) if you want a "Book an introductory call" button. | 🟢 | Contact, CTAs |
| D-15 | **Job listings** | The job board is built (see docs/JOBS.md) and shows an honest empty state until real roles are added. Send open roles to publish them; only genuine vacancies. | 🟠 | /careers/ and /careers/jobs/* |
| D-16 | **Supplier capability statement approval** | Approve the content, then regenerate the PDF (`npm run build && npm run pdf`), especially after D-03. | 🟠 | /partnerships/supplier-capability/ and the PDF |
| D-17 | **Geographic coverage and MSP/VMS readiness** | The site says "Canada, primary focus on Ontario and the GTA; remote and hybrid roles across Canada" and describes an *intended* MSP/VMS supplier approach. Confirm both. | 🟠 | Supplier statement, MSP & VMS page |
| D-18 | **Google Search Console** | Verify the domain and submit the sitemap so Google replaces the old site in results. Steps in SEO_REPORT.md. | 🟠 | Search visibility |

## Items removed from the public site during this pass

These lived in source code as internal notes. They were deleted from the code (not hidden) and are captured above:

- "Confirm the reply-time commitment before launch" (contact page) → contact page no longer promises a reply time.
- "Only the city is shown; add a street address if…" → decided: Toronto, city only.
- Contractor employment, payroll, insurance, fee and guarantee notes on the three solution pages → D-09.
- "Do not claim approved supplier status…" (MSP & VMS page) → the public page keeps its honest disclaimer; internal rule kept here and in CONTENT_INVENTORY.md.
- Supplier readiness checklist with "Confirm" statuses → D-02, D-03, D-09, D-16.
- "Draft article… set the publication date" → D-11.
- "Add verifiable company facts…" (About) → D-03.
- Placeholder leadership profiles → D-08.
