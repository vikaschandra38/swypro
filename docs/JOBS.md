# Posting a job on swypro.com

The careers page lists open roles automatically. Each role gets its own page (`/careers/jobs/<slug>/`) and the data Google needs to show it in Google for Jobs.

## Easiest way

Send Claude the details below for each role. It adds the role and publishes it.

## What to provide

| Field | Example | Required |
|---|---|---|
| Job title | Senior Java Developer | yes |
| Specialization | Software Engineering (one of the eight on the site) | yes |
| Engagement | Contract / Permanent / Contract-to-hire | yes |
| Contract length | 12 months | contract only |
| City and province | Toronto, ON | yes |
| Workplace | On-site / Hybrid / Remote | yes |
| Pay range (CAD) | $85–$95 per hour, or $130,000–$150,000 per year | optional, recommended |
| Summary | One or two sentences | yes |
| Responsibilities | 3–6 bullet points | yes |
| Requirements | 3–6 bullet points | yes |
| Nice to have | bullet points | optional |
| Last day to show it | 2027-01-31 | yes |

## Rules

- **Only real, open roles.** Never post sample or placeholder jobs: Google can penalize the whole site.
- Do not name the client unless they have agreed to it.
- Roles disappear from the site automatically after their last day. The site rebuilds every morning.
- To take a role down early, remove it from `src/data/jobs.ts` and publish.

## Doing it yourself (in the code)

Add an entry to the `jobs` list in `src/data/jobs.ts`:

```ts
export const jobs: Job[] = [
  {
    slug: 'senior-java-developer-toronto',
    title: 'Senior Java Developer',
    specialization: 'Software Engineering',
    engagement: 'Contract',
    duration: '12 months',
    city: 'Toronto',
    province: 'ON',
    workplace: 'Hybrid',
    pay: { min: 85, max: 95, unit: 'HOUR' },
    posted: '2026-12-16',
    validThrough: '2027-01-31',
    summary: 'Build and modernize payment services for a large Canadian financial institution.',
    responsibilities: ['Design and build Java / Spring Boot services', 'Work with architects on the move to the cloud'],
    requirements: ['7+ years of Java', 'Spring Boot and REST APIs', 'Experience in regulated environments'],
    niceToHave: ['Kafka', 'Azure'],
  },
];
```
