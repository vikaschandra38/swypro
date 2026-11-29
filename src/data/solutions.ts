export type Solution = {
  slug: string;
  name: string;
  index: string;
  short: string;
  bestWhen: string;
  headline: string;
  intro: string;
  fit: string[];
  steps: { title: string; text: string }[];
  includes: string[];
  review?: string;
};

export const solutions: Solution[] = [
  {
    slug: 'contract-it-staffing',
    name: 'Contract IT Staffing',
    index: '01',
    short: 'Skilled technology professionals for defined projects, programs and peaks in demand.',
    bestWhen: 'You need proven skills for a defined period, quickly.',
    headline: 'Specialists for the work in front of you.',
    intro:
      'Contract staffing gives your team experienced technology professionals for a defined period: a migration, a release, a program phase or a gap while you hire permanently.',
    fit: [
      'A project with a clear scope and timeline',
      'Specialist skills your team does not need permanently',
      'Coverage for leave, attrition or a sudden spike in demand',
      'Programs that need to scale up and down by phase',
    ],
    steps: [
      { title: 'Intake', text: 'We confirm the work, the must-have skills, rate range, location and start date.' },
      { title: 'Search and evaluation', text: 'We identify and assess candidates against the requirement, not only the keywords.' },
      { title: 'Shortlist', text: 'You receive a small number of documented profiles with our evaluation notes.' },
      { title: 'Onboarding', text: 'We coordinate checks, paperwork and the first-day logistics.' },
      { title: 'Assignment support', text: 'We stay in contact with you and the consultant through the assignment.' },
    ],
    includes: ['Documented evaluation for each candidate', 'Reference and background check coordination', 'Single point of contact', 'Extension and transition planning'],
    review:
      'Confirm the employment model for contractors (incorporated vs. employee), payroll arrangements and insurance coverage before publishing operational details.',
  },
  {
    slug: 'permanent-recruitment',
    name: 'Permanent Recruitment',
    index: '02',
    short: 'Long-term hires for core engineering, data, security and leadership roles.',
    bestWhen: 'The role is central to your team for years, not months.',
    headline: 'Hires your team will still be glad about in three years.',
    intro:
      'Permanent recruitment is for roles that shape your team: senior engineers, architects and leaders. We take time to understand the role, the team and the person who will thrive in it.',
    fit: [
      'Core roles that hold critical knowledge',
      'Senior and leadership hires',
      'Building or rebuilding a team',
      'Roles hard to fill through job postings alone',
    ],
    steps: [
      { title: 'Role definition', text: 'We work with you to define the role, the team context and what success looks like.' },
      { title: 'Market search', text: 'We approach candidates directly, including people not actively looking.' },
      { title: 'Evaluation', text: 'Technical and situational evaluation before any profile reaches you.' },
      { title: 'Interview management', text: 'We coordinate interviews and share feedback in both directions.' },
      { title: 'Offer and onboarding', text: 'We help close the offer and stay in touch through the first months.' },
    ],
    includes: ['Role and market calibration', 'Direct candidate outreach', 'Structured evaluation notes', 'Offer and resignation support'],
    review: 'Confirm fee model and replacement guarantee terms before publishing them.',
  },
  {
    slug: 'contract-to-hire',
    name: 'Contract-to-Hire',
    index: '03',
    short: 'Begin on contract, then convert to a permanent hire when both sides are ready.',
    bestWhen: 'You want to see the work before making a permanent commitment.',
    headline: 'Work together first. Decide with evidence.',
    intro:
      'Contract-to-hire starts as a contract assignment with a plan to convert to permanent employment. Both sides see the fit in real work before committing.',
    fit: [
      'New roles where the scope is still taking shape',
      'Teams that want to reduce hiring risk',
      'Candidates moving into a new domain or industry',
      'Budgets that start in project funding and move to operating',
    ],
    steps: [
      { title: 'Agree the path', text: 'We agree the contract term, the conversion window and terms upfront.' },
      { title: 'Search and evaluation', text: 'Candidates are assessed for long-term fit as well as immediate skills.' },
      { title: 'Contract phase', text: 'The professional starts on assignment while we check in with both sides.' },
      { title: 'Conversion review', text: 'Before the window closes, we review fit with you and the candidate.' },
      { title: 'Permanent hire', text: 'We manage the transition to your payroll.' },
    ],
    includes: ['Conversion terms agreed in advance', 'Check-ins during the contract', 'Structured conversion review', 'Transition coordination'],
    review: 'Confirm conversion fee structure and minimum contract term before publishing.',
  },
];

export const getSolution = (slug: string) => solutions.find((s) => s.slug === slug);
