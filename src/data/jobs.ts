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

export const jobs: Job[] = [];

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

export const applyHref = (j: Job) => `/contact/?for=professionals&job=${encodeURIComponent(j.title)}#form`;
