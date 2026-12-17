/**
 * Open roles shown on /careers/ and at /careers/jobs/<slug>/.
 *
 * Only real, currently open vacancies belong here (Google penalizes fake or expired
 * JobPosting data). A role disappears from the site automatically after `validThrough`;
 * the deploy workflow rebuilds the site daily so expired roles drop off.
 *
 * To add a role, copy the example in docs/JOBS.md into the `jobs` list below.
 */
export type Engagement = 'Contract' | 'Permanent' | 'Contract-to-hire';
export type Workplace = 'On-site' | 'Hybrid' | 'Remote';

export type Job = {
  slug: string; // URL part, e.g. 'senior-java-developer-toronto'
  title: string;
  specialization: string; // one of the eight expertise names
  engagement: Engagement;
  duration?: string; // contract length, e.g. '12 months'
  city: string; // e.g. 'Toronto'
  province: string; // two-letter code, e.g. 'ON'
  workplace: Workplace;
  pay?: { min: number; max: number; unit: 'HOUR' | 'YEAR' }; // CAD; leave out if not shared
  posted: string; // YYYY-MM-DD
  validThrough: string; // YYYY-MM-DD, the last day the role is shown
  summary: string; // one or two sentences
  responsibilities: string[];
  requirements: string[];
  niceToHave?: string[];
};

export const jobs: Job[] = [
  {
    slug: 'account-manager-remote-canada',
    title: 'Account Manager, IT Staffing',
    specialization: 'Join the Swypro team',
    engagement: 'Permanent',
    city: 'Toronto',
    province: 'ON',
    workplace: 'Remote',
    posted: '2026-12-17',
    validThrough: '2027-02-15',
    summary: 'Build relationships with technology hiring managers and procurement teams across Canada, and bring new IT staffing requirements to the Swypro recruiting team.',
    responsibilities: [
      'Open conversations with technology leaders, hiring managers and procurement teams, with a focus on banking, insurance, government and technology',
      'Run a clear intake for each new role and agree terms with the client',
      'Work closely with our technical recruiters so every shortlist matches the requirement',
      'Look after clients through interviews, offers, onboarding and contract extensions',
      'Keep accurate notes and a healthy pipeline of opportunities',
    ],
    requirements: [
      '3+ years in IT staffing, technology sales, business development or account management',
      'A working understanding of IT roles and of contract and permanent hiring in Canada',
      'Confident, clear communication by phone, video and email',
      'Organized and self-directed when working remotely',
      'Legally entitled to work in Canada',
    ],
    niceToHave: ['Existing relationships with enterprise technology buyers', 'Experience with MSP or VMS programs', 'French'],
  },
  {
    slug: 'technical-recruiter-remote-canada',
    title: 'Technical Recruiter',
    specialization: 'Join the Swypro team',
    engagement: 'Permanent',
    city: 'Toronto',
    province: 'ON',
    workplace: 'Remote',
    posted: '2026-12-17',
    validThrough: '2027-02-15',
    summary: 'Find, screen and place software, cloud, data and security professionals for enterprise clients, with a real technical conversation before every submission.',
    responsibilities: [
      'Source IT professionals through LinkedIn, job boards, referrals and our network',
      'Hold structured technical screening conversations and write clear evaluation notes',
      'Confirm right to represent and the candidate’s consent before every submission',
      'Coordinate interviews, offers and onboarding with candidates and clients',
      'Keep candidate records accurate and handle personal information with care',
    ],
    requirements: [
      '2+ years recruiting for IT roles, in an agency or in-house',
      'Comfortable discussing technology such as Java, cloud, data and security with candidates',
      'Strong sourcing skills, including LinkedIn Recruiter or similar tools',
      'Clear, honest communication and good organization when working remotely',
      'Legally entitled to work in Canada',
    ],
    niceToHave: ['Experience with an applicant tracking system', 'Contract staffing experience', 'French'],
  },
];

/**
 * A clearly fictional role used only by the automated test build (dist-test),
 * so the job pages can be tested before any real role is added. Never shipped.
 */
const testJob: Job = {
  slug: 'test-role-do-not-apply',
  title: 'Test Role (not a real job)',
  specialization: 'Data Engineering',
  engagement: 'Contract',
  duration: '12 months',
  city: 'Toronto',
  province: 'ON',
  workplace: 'Hybrid',
  pay: { min: 80, max: 95, unit: 'HOUR' },
  posted: '2026-01-01',
  validThrough: '2099-12-31',
  summary: 'This listing exists only in the automated test build.',
  responsibilities: ['Test responsibility one', 'Test responsibility two'],
  requirements: ['Test requirement one', 'Test requirement two'],
  niceToHave: ['Test nice-to-have'],
};

const includeTestJob = import.meta.env.PUBLIC_SAMPLE_JOBS === '1';

/** Roles that are open on the day the site is built, newest first. */
export function openJobs(today = new Date().toISOString().slice(0, 10)): Job[] {
  return [...jobs, ...(includeTestJob ? [testJob] : [])]
    .filter((j) => j.validThrough >= today)
    .sort((a, b) => b.posted.localeCompare(a.posted));
}

export const payLabel = (j: Job) =>
  j.pay ? `$${j.pay.min.toLocaleString('en-CA')}–$${j.pay.max.toLocaleString('en-CA')} ${j.pay.unit === 'HOUR' ? 'per hour' : 'per year'}` : '';

/** Where the role is, in plain words: remote roles say so instead of naming a city. */
export const placeLabel = (j: Job) => (j.workplace === 'Remote' ? 'Remote · Canada' : `${j.city}, ${j.province} · ${j.workplace}`);

export const applyHref = (j: Job) => `/contact/?for=professionals&job=${encodeURIComponent(j.title)}#form`;
