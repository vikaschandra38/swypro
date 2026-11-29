export type Industry = {
  slug: string;
  name: string;
  short: string;
  headline: string;
  intro: string;
  themes: { title: string; text: string }[];
  roles: string[];
  considerations: string[];
  expertise: string[];
  art: 'bank' | 'insurance' | 'government' | 'technology';
};

/** Target markets. None of this content claims existing clients in the sector. */
export const industries: Industry[] = [
  {
    slug: 'banking-financial-services',
    name: 'Banking & Financial Services',
    art: 'bank',
    short: 'Core modernization, payments, digital channels, data and risk technology.',
    headline: 'Technology talent for institutions where reliability is the product.',
    intro:
      'Canadian banks, credit unions, asset managers and payment companies run some of the most demanding technology estates in the country. We focus on the roles that keep them modern, secure and compliant.',
    themes: [
      { title: 'Payments modernization', text: 'Real-time payments, ISO 20022 messaging and the integration work around them.' },
      { title: 'Core and channel modernization', text: 'Moving from legacy cores to services and APIs while channels stay available.' },
      { title: 'Data, risk and regulatory reporting', text: 'Data platforms that support finance, risk and regulatory obligations.' },
      { title: 'Technology risk and resilience', text: 'Security, resilience and third-party risk programs shaped by regulatory guidance.' },
    ],
    roles: ['Java and .NET engineers', 'Data engineers and architects', 'Cloud and platform engineers', 'IAM and security engineers', 'Performance and automation testers', 'Business systems analysts'],
    considerations: [
      'Enhanced background and credit checks are common. We confirm candidate readiness early.',
      'Hybrid on-site patterns in the Greater Toronto Area are typical.',
      'Supplier onboarding often includes third-party risk questionnaires. See our supplier capability page.',
    ],
    expertise: ['software-engineering', 'data-engineering', 'cybersecurity', 'cloud-devops'],
  },
  {
    slug: 'insurance',
    name: 'Insurance',
    art: 'insurance',
    short: 'Policy and claims platforms, actuarial data and digital distribution.',
    headline: 'Talent for insurers modernizing the systems behind every policy.',
    intro:
      'Property and casualty, life and specialty insurers are replacing policy administration and claims systems, building data platforms and opening digital channels. We recruit for that work.',
    themes: [
      { title: 'Core platform replacement', text: 'Policy, billing and claims programs on platforms such as Guidewire and Duck Creek.' },
      { title: 'Actuarial and finance data', text: 'Data platforms that support pricing, reserving and financial reporting.' },
      { title: 'Digital distribution', text: 'Broker and customer portals, quoting and self-service experiences.' },
      { title: 'Claims automation', text: 'Document processing, workflow and analytics that shorten claim cycles.' },
    ],
    roles: ['Guidewire developers', 'Integration developers', 'Data engineers', 'QA automation engineers', 'Business analysts', 'Solution architects'],
    considerations: [
      'Platform-specific experience is often required. We verify modules and versions.',
      'Programs run in multi-year phases. We plan for continuity across releases.',
      'Bilingual (English and French) roles are common for national carriers.',
    ],
    expertise: ['enterprise-applications', 'data-engineering', 'quality-engineering', 'software-engineering'],
  },
  {
    slug: 'government-public-sector',
    name: 'Government & Public Sector',
    art: 'government',
    short: 'Digital services, modernization and secure infrastructure for public bodies.',
    headline: 'Technology professionals for public services people rely on.',
    intro:
      'Federal, provincial and municipal organizations are modernizing digital services, legacy systems and infrastructure. These roles come with specific requirements, and we plan around them from the start.',
    themes: [
      { title: 'Digital service delivery', text: 'Accessible, bilingual online services built to public-sector standards.' },
      { title: 'Legacy modernization', text: 'Replacing or wrapping long-lived systems without interrupting services.' },
      { title: 'Secure infrastructure', text: 'Cloud adoption and network work under public-sector security controls.' },
      { title: 'Data and analytics', text: 'Data platforms that support program decisions and public reporting.' },
    ],
    roles: ['Developers and architects', 'Cloud and infrastructure engineers', 'Security analysts', 'Business and systems analysts', 'Project and program managers', 'Accessibility specialists'],
    considerations: [
      'Many roles require government security screening (for example Reliability Status or Secret), held by the candidate.',
      'Official-language requirements are confirmed at intake.',
      'Public procurement typically runs through formal methods of supply. Swypro does not currently claim a position on any supply arrangement or standing offer.',
    ],
    expertise: ['cloud-devops', 'cybersecurity', 'infrastructure-sre', 'technology-leadership'],
  },
  {
    slug: 'technology',
    name: 'Technology',
    art: 'technology',
    short: 'Software companies, scale-ups and digital product teams.',
    headline: 'Engineers for teams whose product is the technology.',
    intro:
      'Software companies and digital product teams hire differently: faster cycles, more permanent hires and close attention to engineering culture. We adapt our process to match.',
    themes: [
      { title: 'Product engineering', text: 'Engineers who care about users, not only tickets.' },
      { title: 'Platform and infrastructure', text: 'Teams that keep developer velocity high as the company grows.' },
      { title: 'Data and machine learning', text: 'Engineers who take models and analytics from notebook to production.' },
      { title: 'Engineering leadership', text: 'Managers and leads who can scale a team without losing its standards.' },
    ],
    roles: ['Full-stack and backend engineers', 'Platform and SRE engineers', 'Data and ML engineers', 'Engineering managers', 'Product-minded frontend engineers', 'Security engineers'],
    considerations: [
      'Permanent hiring is the norm. Compensation often includes equity.',
      'Remote and hybrid expectations vary widely. We confirm them at intake.',
      'Engineering culture fit is assessed alongside technical depth.',
    ],
    expertise: ['software-engineering', 'cloud-devops', 'data-engineering', 'technology-leadership'],
  },
];

export const getIndustry = (slug: string) => industries.find((i) => i.slug === slug);
