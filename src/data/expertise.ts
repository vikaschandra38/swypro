export type Expertise = {
  slug: string;
  name: string;
  index: string;
  short: string;
  headline: string;
  intro: string;
  context: string;
  roles: string[];
  stack: string[];
  evaluate: { title: string; text: string }[];
  industries: string[];
  glyph: 'code' | 'cloud' | 'data' | 'shield' | 'pulse' | 'check' | 'grid' | 'compass';
};

export const expertise: Expertise[] = [
  {
    slug: 'software-engineering',
    name: 'Software Engineering',
    index: '01',
    glyph: 'code',
    short: 'Backend, full-stack, frontend and mobile engineers who ship production systems.',
    headline: 'Engineers who have shipped the kind of system you are building.',
    intro:
      'We recruit software engineers for enterprise product and platform teams: people who can work inside an existing codebase, respect its constraints and still move it forward.',
    context:
      'Most enterprise engineering roles are not greenfield. They involve legacy integrations, regulated release processes and many stakeholders. We look for engineers whose experience matches that reality, not only the keywords in a job description.',
    roles: [
      'Backend engineers (Java, .NET, Go)',
      'Full-stack engineers',
      'Frontend engineers (React, Angular)',
      'Mobile engineers (iOS, Android)',
      'API and integration developers',
      'Staff and principal engineers',
    ],
    stack: ['Java', 'Spring Boot', '.NET / C#', 'Node.js', 'TypeScript', 'React', 'Angular', 'Python', 'Kotlin', 'Swift', 'Go', 'REST & GraphQL', 'Kafka', 'Microservices'],
    evaluate: [
      { title: 'Systems they built', text: 'We discuss real systems: scale, architecture, what broke and what they would change.' },
      { title: 'Design trade-offs', text: 'We probe how candidates reason about consistency, performance and maintainability.' },
      { title: 'Delivery context', text: 'We confirm experience with code review, testing discipline and controlled release processes.' },
    ],
    industries: ['banking-financial-services', 'insurance', 'technology'],
  },
  {
    slug: 'cloud-devops',
    name: 'Cloud & DevOps',
    index: '02',
    glyph: 'cloud',
    short: 'Cloud architects, platform and DevOps engineers across AWS, Azure and GCP.',
    headline: 'Platform people who make delivery boring, in the best sense.',
    intro:
      'We recruit cloud and DevOps professionals who build the paved roads other teams depend on: landing zones, pipelines, Kubernetes platforms and infrastructure as code.',
    context:
      'Cloud work in enterprises is shaped by security reviews, cost controls and hybrid estates. Strong candidates can show they have operated inside those guardrails, not only in a personal sandbox.',
    roles: [
      'Cloud architects',
      'Platform engineers',
      'DevOps and CI/CD engineers',
      'Kubernetes engineers',
      'Cloud migration leads',
      'FinOps analysts',
    ],
    stack: ['AWS', 'Microsoft Azure', 'Google Cloud', 'Kubernetes', 'OpenShift', 'Terraform', 'Ansible', 'Helm', 'Argo CD', 'GitHub Actions', 'Azure DevOps', 'Jenkins', 'Docker'],
    evaluate: [
      { title: 'Environments operated', text: 'We map the scale, regions and compliance constraints of the platforms they have run.' },
      { title: 'Infrastructure as code', text: 'We discuss module design, state management and how changes are reviewed and promoted.' },
      { title: 'Incident ownership', text: 'We ask about outages they handled and what changed afterwards.' },
    ],
    industries: ['banking-financial-services', 'government-public-sector', 'technology'],
  },
  {
    slug: 'data-engineering',
    name: 'Data Engineering',
    index: '03',
    glyph: 'data',
    short: 'Data engineers, architects and analytics specialists for modern data platforms.',
    headline: 'Data talent that understands where the numbers end up.',
    intro:
      'We recruit data engineers, architects and analytics professionals who build reliable pipelines and platforms that finance, risk and product teams can trust.',
    context:
      'Data roles vary widely: a lakehouse migration needs different people than a reporting modernization. We start by understanding the platform, the consumers of the data and the governance around it.',
    roles: [
      'Data engineers',
      'Analytics engineers',
      'Data architects',
      'Machine learning engineers',
      'BI and reporting developers',
      'Data governance analysts',
    ],
    stack: ['Python', 'SQL', 'Apache Spark', 'Databricks', 'Snowflake', 'Azure Data Factory', 'AWS Glue', 'Kafka', 'dbt', 'Airflow', 'Power BI', 'Informatica'],
    evaluate: [
      { title: 'Pipeline depth', text: 'We review how candidates handle volume, late data, schema change and reprocessing.' },
      { title: 'Modelling judgement', text: 'We discuss how they model data for the people who consume it.' },
      { title: 'Quality and lineage', text: 'We confirm experience with testing, lineage and governance in controlled environments.' },
    ],
    industries: ['banking-financial-services', 'insurance', 'technology'],
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    index: '04',
    glyph: 'shield',
    short: 'Security architects, IAM, cloud security, SOC and governance specialists.',
    headline: 'Security professionals who can explain risk to the business.',
    intro:
      'We recruit cybersecurity professionals across architecture, identity, operations and governance, for organizations where a security gap is a business risk, not only a technical one.',
    context:
      'Security hiring needs care: certifications matter, but so does judgement. We check both, and we confirm any security clearance or regulated-industry requirements early in the process.',
    roles: [
      'Security architects',
      'Identity and access management engineers',
      'Cloud security engineers',
      'SOC analysts and incident responders',
      'Application security engineers',
      'GRC and risk analysts',
    ],
    stack: ['Okta', 'Microsoft Entra ID', 'CyberArk', 'SailPoint', 'Splunk', 'Microsoft Sentinel', 'CrowdStrike', 'Palo Alto Networks', 'NIST CSF', 'ISO 27001', 'SOC 2'],
    evaluate: [
      { title: 'Domain fit', text: 'We separate architecture, engineering, operations and governance profiles. They are different jobs.' },
      { title: 'Credentials verified', text: 'Certifications and clearances are confirmed with the candidate and documented before submission.' },
      { title: 'Communication', text: 'We assess how clearly candidates explain risk and trade-offs to non-specialists.' },
    ],
    industries: ['banking-financial-services', 'government-public-sector', 'insurance'],
  },
  {
    slug: 'infrastructure-sre',
    name: 'Infrastructure & SRE',
    index: '05',
    glyph: 'pulse',
    short: 'Site reliability, network, systems and observability engineers.',
    headline: 'The people who keep critical systems running at 3 a.m.',
    intro:
      'We recruit infrastructure and reliability engineers for hybrid estates: on-premises data centres, private cloud and public cloud operating side by side.',
    context:
      'Reliability roles depend on operating experience. We look for candidates who have carried a pager, run post-incident reviews and improved systems because of them.',
    roles: [
      'Site reliability engineers',
      'Network engineers',
      'Linux and Windows systems engineers',
      'Observability engineers',
      'Infrastructure architects',
      'Database administrators',
    ],
    stack: ['Linux', 'Windows Server', 'VMware', 'Cisco', 'Fortinet', 'Datadog', 'Prometheus', 'Grafana', 'Dynatrace', 'ServiceNow', 'Ansible', 'PostgreSQL', 'Oracle'],
    evaluate: [
      { title: 'Operating history', text: 'We ask about on-call, service levels and the systems they were accountable for.' },
      { title: 'Automation habit', text: 'We look for engineers who remove repetitive work rather than repeat it.' },
      { title: 'Change discipline', text: 'We confirm familiarity with ITIL-style change and incident processes where the role requires it.' },
    ],
    industries: ['banking-financial-services', 'government-public-sector', 'insurance'],
  },
  {
    slug: 'quality-engineering',
    name: 'Quality Engineering',
    index: '06',
    glyph: 'check',
    short: 'Test automation, SDET, performance and accessibility testing specialists.',
    headline: 'Quality engineers who build confidence into the pipeline.',
    intro:
      'We recruit quality engineering professionals who treat testing as engineering: automation frameworks, performance testing and accessibility testing built into delivery.',
    context:
      'In regulated environments, release confidence matters as much as speed. Good quality engineers make both possible. We look for people who design test strategy, not only write test cases.',
    roles: [
      'Test automation engineers',
      'Software development engineers in test',
      'Performance test engineers',
      'QA leads and test managers',
      'Accessibility testers',
      'Mobile test engineers',
    ],
    stack: ['Playwright', 'Selenium', 'Cypress', 'Appium', 'JMeter', 'LoadRunner', 'k6', 'Postman', 'Tricentis Tosca', 'Cucumber', 'axe', 'JUnit / TestNG'],
    evaluate: [
      { title: 'Framework design', text: 'We discuss how their automation is structured, maintained and kept reliable.' },
      { title: 'Strategy', text: 'We assess how they decide what to test, at which layer, and what not to automate.' },
      { title: 'Pipeline integration', text: 'We confirm their tests run in CI and that teams act on the results.' },
    ],
    industries: ['banking-financial-services', 'insurance', 'government-public-sector'],
  },
  {
    slug: 'enterprise-applications',
    name: 'Enterprise Applications',
    index: '07',
    glyph: 'grid',
    short: 'Salesforce, SAP, ServiceNow, Dynamics 365, Workday and Guidewire specialists.',
    headline: 'Platform specialists who know the product and the process.',
    intro:
      'We recruit consultants, developers and administrators for the enterprise platforms that run finance, customer, service and policy operations.',
    context:
      'Enterprise application roles sit between technology and business process. The best candidates understand both: how the platform is configured and why the business works the way it does.',
    roles: [
      'Salesforce developers and administrators',
      'SAP functional and technical consultants',
      'ServiceNow developers',
      'Microsoft Dynamics 365 consultants',
      'Workday consultants',
      'Guidewire developers',
    ],
    stack: ['Salesforce', 'SAP S/4HANA', 'ServiceNow', 'Dynamics 365', 'Workday', 'Guidewire', 'Oracle E-Business Suite', 'MuleSoft', 'Power Platform'],
    evaluate: [
      { title: 'Platform depth', text: 'We confirm modules, versions and the size of the implementations they have worked on.' },
      { title: 'Process knowledge', text: 'We assess understanding of the business process behind the configuration.' },
      { title: 'Project role', text: 'We separate implementation, support and enhancement experience. Each suits different work.' },
    ],
    industries: ['insurance', 'banking-financial-services', 'government-public-sector'],
  },
  {
    slug: 'technology-leadership',
    name: 'Technology Leadership',
    index: '08',
    glyph: 'compass',
    short: 'Engineering managers, architects, program and delivery leaders.',
    headline: 'Leaders who can hold the roadmap and the team together.',
    intro:
      'We recruit technology leaders who connect strategy and delivery: engineering managers, enterprise architects, program managers and delivery leads.',
    context:
      'Leadership searches take more care. We spend time understanding the team, the stakeholders and the situation the leader is walking into, then speak with candidates about the same things.',
    roles: [
      'Engineering managers and directors',
      'Enterprise and solution architects',
      'Program and project managers',
      'Delivery leads and Scrum masters',
      'Product owners',
      'Business and systems analysts',
    ],
    stack: ['TOGAF', 'SAFe', 'Scrum', 'Kanban', 'PMP / PRINCE2', 'Jira', 'Azure DevOps Boards', 'Portfolio governance', 'Vendor management'],
    evaluate: [
      { title: 'Situational fit', text: 'We match leaders to the situation: build, turnaround, scale or steady-state.' },
      { title: 'Track record', text: 'We discuss outcomes they owned, with references confirmed before an offer.' },
      { title: 'Stakeholder range', text: 'We assess how they work with executives, delivery teams and vendors.' },
    ],
    industries: ['banking-financial-services', 'insurance', 'government-public-sector', 'technology'],
  },
];

export const getExpertise = (slug: string) => expertise.find((e) => e.slug === slug);
