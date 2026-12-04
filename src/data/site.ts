/**
 * Verified company facts. Everything here was taken from the existing swypro.com
 * site (legacy/) or the Swypro LinkedIn page. Do not add claims (clients,
 * licences, certifications, supplier approvals) without documented evidence.
 */
export const site = {
  name: 'Swypro',
  /** Registered legal name to be confirmed: FOUNDER_DECISIONS.md D-03. */
  legalName: 'Swypro Inc.',
  url: 'https://swypro.com',
  description:
    'Swypro is a specialized IT recruitment firm in Canada. We find, evaluate and deliver software, cloud, data and security professionals for enterprise technology teams.',
  email: 'info@swypro.com',
  phone: '+1 647-872-7236',
  phoneHref: 'tel:+16478727236',
  whatsapp: 'https://api.whatsapp.com/send?phone=16478727236',
  linkedin: 'https://www.linkedin.com/company/swypro-inc',
  facebook: 'https://www.facebook.com/people/Swypro-Inc/100094009957394',
  /** Headquarters city, matching the LinkedIn page. No street address is published. */
  address: {
    city: 'Toronto',
    region: 'ON',
    country: 'Canada',
  },
} as const;

/**
 * Form delivery mode, chosen at build time (see DEPLOYMENT_GUIDE.md):
 *  - 'off'        (default) no form; the contact page shows email, phone and WhatsApp instead.
 *  - 'test'       for development and automated tests only: the form works but sends nothing.
 *  - 'worker'     posts to Swypro's own Cloudflare Worker (worker/), which validates,
 *                 rate-limits, checks files and forwards to the inbox.
 *  - 'formsubmit' legacy relay through formsubmit.co.
 * Live collection of personal information must stay off until FOUNDER_DECISIONS.md D-01 is approved.
 */
export type FormMode = 'off' | 'test' | 'worker' | 'formsubmit';
const envMode = (import.meta.env.PUBLIC_FORMS_MODE ?? 'off') as string;
export const forms = {
  mode: (['off', 'test', 'worker', 'formsubmit'].includes(envMode) ? envMode : 'off') as FormMode,
  workerEndpoint: (import.meta.env.PUBLIC_FORMS_ENDPOINT ?? '') as string,
  turnstileSiteKey: (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? '') as string,
  formsubmit: {
    ajax: 'https://formsubmit.co/ajax/8205485e31d736b526edde8e2314aa53',
    post: 'https://formsubmit.co/8205485e31d736b526edde8e2314aa53',
  },
  maxFileMB: 5,
};
/** Where the browser sends submissions, or '' when nothing is sent. */
export const formEndpoint =
  forms.mode === 'worker' ? forms.workerEndpoint : forms.mode === 'formsubmit' ? forms.formsubmit.ajax : '';

export const mail = (subject: string, body = '') =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

export type NavLink = { label: string; href: string; desc?: string };
export type NavItem = {
  label: string;
  href?: string;
  feature?: { title: string; text: string; href: string; cta: string };
  groups?: { title: string; links: NavLink[] }[];
};

export const nav: NavItem[] = [
  {
    label: 'Solutions',
    feature: {
      title: 'Three ways to engage',
      text: 'Contract, permanent and contract-to-hire recruitment for technology teams.',
      href: '/solutions/',
      cta: 'Compare engagement models',
    },
    groups: [
      {
        title: 'Engagement models',
        links: [
          { label: 'Contract IT Staffing', href: '/solutions/contract-it-staffing/', desc: 'Specialists for defined projects and peaks' },
          { label: 'Permanent Recruitment', href: '/solutions/permanent-recruitment/', desc: 'Long-term hires for core teams' },
          { label: 'Contract-to-Hire', href: '/solutions/contract-to-hire/', desc: 'Work together first, then convert' },
        ],
      },
      {
        title: 'Workforce programs',
        links: [{ label: 'MSP & VMS Partnerships', href: '/partnerships/msp-vms/', desc: 'Supplier approach for managed programs' }],
      },
    ],
  },
  {
    label: 'Expertise',
    feature: {
      title: 'Information technology only',
      text: 'Eight disciplines, recruited by people who understand the work.',
      href: '/expertise/',
      cta: 'Explore all expertise',
    },
    groups: [
      {
        title: 'Build',
        links: [
          { label: 'Software Engineering', href: '/expertise/software-engineering/' },
          { label: 'Cloud & DevOps', href: '/expertise/cloud-devops/' },
          { label: 'Data Engineering', href: '/expertise/data-engineering/' },
          { label: 'Quality Engineering', href: '/expertise/quality-engineering/' },
        ],
      },
      {
        title: 'Run & lead',
        links: [
          { label: 'Cybersecurity', href: '/expertise/cybersecurity/' },
          { label: 'Infrastructure & SRE', href: '/expertise/infrastructure-sre/' },
          { label: 'Enterprise Applications', href: '/expertise/enterprise-applications/' },
          { label: 'Technology Leadership', href: '/expertise/technology-leadership/' },
        ],
      },
    ],
  },
  {
    label: 'Industries',
    feature: {
      title: 'Where we focus',
      text: 'Sectors where technology delivery is regulated, complex and consequential.',
      href: '/industries/banking-financial-services/',
      cta: 'Start with financial services',
    },
    groups: [
      {
        title: 'Target sectors',
        links: [
          { label: 'Banking & Financial Services', href: '/industries/banking-financial-services/' },
          { label: 'Insurance', href: '/industries/insurance/' },
          { label: 'Government & Public Sector', href: '/industries/government-public-sector/' },
          { label: 'Technology', href: '/industries/technology/' },
        ],
      },
    ],
  },
  {
    label: 'Partnerships',
    feature: {
      title: 'Supplier capability statement',
      text: 'A one-page summary for procurement teams. Print or save as PDF.',
      href: '/partnerships/supplier-capability/',
      cta: 'View capability statement',
    },
    groups: [
      {
        title: 'For programs & partners',
        links: [
          { label: 'MSP & VMS Partnerships', href: '/partnerships/msp-vms/', desc: 'How we work inside your program' },
          { label: 'Supplier Capability', href: '/partnerships/supplier-capability/', desc: 'Specializations, process, readiness' },
          { label: 'Partner with Swypro', href: '/partnerships/partner/', desc: 'Primes, MSPs and delivery partners' },
        ],
      },
    ],
  },
  {
    label: 'Company',
    groups: [
      {
        title: 'Swypro',
        links: [
          { label: 'About Swypro', href: '/about/' },
          { label: 'Our Approach', href: '/approach/' },
          { label: 'Careers', href: '/careers/' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'Insights', href: '/insights/' },
          { label: 'FAQ', href: '/faq/' },
        ],
      },
    ],
  },
  { label: 'Careers', href: '/careers/' },
  { label: 'Contact', href: '/contact/' },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: 'Solutions',
    links: [
      { label: 'Contract IT Staffing', href: '/solutions/contract-it-staffing/' },
      { label: 'Permanent Recruitment', href: '/solutions/permanent-recruitment/' },
      { label: 'Contract-to-Hire', href: '/solutions/contract-to-hire/' },
      { label: 'MSP & VMS', href: '/partnerships/msp-vms/' },
    ],
  },
  {
    title: 'Expertise',
    links: [
      { label: 'Software Engineering', href: '/expertise/software-engineering/' },
      { label: 'Cloud & DevOps', href: '/expertise/cloud-devops/' },
      { label: 'Data Engineering', href: '/expertise/data-engineering/' },
      { label: 'Cybersecurity', href: '/expertise/cybersecurity/' },
      { label: 'All expertise', href: '/expertise/' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about/' },
      { label: 'Our Approach', href: '/approach/' },
      { label: 'Careers', href: '/careers/' },
      { label: 'Insights', href: '/insights/' },
      { label: 'FAQ', href: '/faq/' },
    ],
  },
  {
    title: 'Partners',
    links: [
      { label: 'Supplier Capability', href: '/partnerships/supplier-capability/' },
      { label: 'Partner with Swypro', href: '/partnerships/partner/' },
      { label: 'Contact', href: '/contact/' },
    ],
  },
];
