// @ts-check
/**
 * Single source of truth for Swypro enquiry forms.
 * Used by the website (browser validation) AND the Cloudflare Worker
 * (server-side validation), so the two can never disagree.
 * Plain JavaScript with JSDoc so it runs unchanged in both places.
 */

export const ENQUIRY_TYPES = /** @type {const} */ ({
  employers: 'Hiring',
  professionals: 'IT professional',
  partners: 'Partner / MSP',
  assistant: 'Website assistant',
});

export const SPECIALIZATIONS = [
  'Software Engineering',
  'Cloud & DevOps',
  'Data Engineering',
  'Cybersecurity',
  'Infrastructure & SRE',
  'Quality Engineering',
  'Enterprise Applications',
  'Technology Leadership',
  'Other or not sure',
];
export const ENGAGEMENTS = ['Contract', 'Permanent', 'Contract-to-hire', 'Not sure yet'];
export const TIMELINES = ['Immediately', 'Within 1 month', '1 to 3 months', 'Exploring options'];
export const PARTNER_TYPES = ['MSP or VMS program', 'Prime contractor', 'Staffing partner', 'Consulting or delivery firm', 'Other'];

/**
 * @typedef {{ name: string, label: string, required?: boolean, type?: 'email'|'phone'|'url'|'text', min?: number, max: number, oneOf?: string[] }} Field
 * @type {Record<keyof typeof ENQUIRY_TYPES, Field[]>}
 */
export const FIELDS = {
  employers: [
    { name: 'name', label: 'Full name', required: true, min: 2, max: 120 },
    { name: 'company', label: 'Company', required: true, min: 2, max: 160 },
    { name: 'email', label: 'Business email', required: true, type: 'email', max: 160 },
    { name: 'phone', label: 'Phone', type: 'phone', max: 40 },
    { name: 'specialization', label: 'Technology specialization', required: true, max: 60, oneOf: SPECIALIZATIONS },
    { name: 'engagement', label: 'Engagement type', required: true, max: 40, oneOf: ENGAGEMENTS },
    { name: 'location', label: 'Work location', max: 160 },
    { name: 'timeline', label: 'Expected timeline', max: 40, oneOf: TIMELINES },
    { name: 'requirements', label: 'Hiring requirements', required: true, min: 20, max: 4000 },
  ],
  professionals: [
    { name: 'name', label: 'Full name', required: true, min: 2, max: 120 },
    { name: 'email', label: 'Email', required: true, type: 'email', max: 160 },
    { name: 'phone', label: 'Phone', type: 'phone', max: 40 },
    { name: 'specialization', label: 'Technology specialization', required: true, max: 60, oneOf: SPECIALIZATIONS },
    { name: 'job_title', label: 'Current job title', required: true, min: 2, max: 160 },
    { name: 'engagement', label: 'Preferred engagement', required: true, max: 40, oneOf: ENGAGEMENTS },
    { name: 'preferred_location', label: 'Preferred location', max: 160 },
    { name: 'linkedin', label: 'LinkedIn profile', type: 'url', max: 200 },
    { name: 'message', label: 'Anything else', max: 2000 },
  ],
  partners: [
    { name: 'name', label: 'Full name', required: true, min: 2, max: 120 },
    { name: 'organization', label: 'Organization', required: true, min: 2, max: 160 },
    { name: 'email', label: 'Business email', required: true, type: 'email', max: 160 },
    { name: 'phone', label: 'Phone', type: 'phone', max: 40 },
    { name: 'partnership_type', label: 'Partnership type', required: true, max: 60, oneOf: PARTNER_TYPES },
    { name: 'coverage', label: 'Geographic coverage', max: 200 },
    { name: 'supply_requirements', label: 'Technology supply requirements', required: true, min: 20, max: 4000 },
    { name: 'additional', label: 'Additional information', max: 2000 },
  ],
  assistant: [
    { name: 'name', label: 'Name', required: true, min: 2, max: 120 },
    { name: 'email', label: 'Email', required: true, type: 'email', max: 160 },
    { name: 'message', label: 'Message', required: true, min: 5, max: 2000 },
    { name: 'page', label: 'Page', max: 200 },
    { name: 'conversation', label: 'Conversation', max: 6000 },
  ],
};

/** Optional or required attachment per enquiry type. */
export const FILES = {
  employers: { name: 'job_description', label: 'Job description', required: false },
  professionals: { name: 'resume', label: 'Résumé', required: true },
  partners: null,
  assistant: null,
};

export const FILE_RULES = {
  maxBytes: 5 * 1024 * 1024,
  extensions: ['pdf', 'doc', 'docx'],
  mime: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]{7,40}$/;
const URL_RE = /^https?:\/\/[^\s]+$/i;

/** Removes control characters and trims; collapses runs of whitespace in single-line fields. */
/** @param {unknown} value @param {boolean} [multiline] */
export function clean(value, multiline = false) {
  const s = String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return multiline ? s.replace(/\r\n?/g, '\n') : s.replace(/\s+/g, ' ');
}

/**
 * Validates one enquiry. Returns a map of field name -> human-readable error.
 * @param {string} type
 * @param {Record<string, unknown>} values
 * @param {{ name: string, size: number } | null} [file]
 * @param {{ consent?: boolean }} [extra]
 */
export function validateEnquiry(type, values, file = null, extra = {}) {
  /** @type {Record<string, string>} */
  const errors = {};
  if (!(type in FIELDS)) return { type: 'Please choose what kind of enquiry this is.' };
  for (const f of FIELDS[/** @type {keyof typeof FIELDS} */ (type)]) {
    const multiline = (f.max ?? 0) > 400;
    const v = clean(values[f.name], multiline);
    const label = f.label.toLowerCase();
    if (!v) {
      if (f.required) errors[f.name] = f.oneOf ? `Please choose your ${label}.` : `Please enter your ${label}.`;
      continue;
    }
    if (f.min && v.length < f.min) errors[f.name] = f.min >= 20 ? `Please add a little more detail (at least ${f.min} characters).` : `Please enter your ${label}.`;
    else if (v.length > f.max) errors[f.name] = `Please keep this under ${f.max} characters.`;
    else if (f.type === 'email' && !EMAIL_RE.test(v)) errors[f.name] = 'Please enter a valid email address, like name@company.com.';
    else if (f.type === 'phone' && !PHONE_RE.test(v)) errors[f.name] = 'Please enter a valid phone number, or leave it empty.';
    else if (f.type === 'url' && !URL_RE.test(v)) errors[f.name] = 'Please enter a full web address starting with https://, or leave it empty.';
    else if (f.oneOf && !f.oneOf.includes(v)) errors[f.name] = `Please choose one of the listed options.`;
  }
  const fileRule = FILES[/** @type {keyof typeof FILES} */ (type)];
  if (fileRule) {
    if (!file || !file.size) {
      if (fileRule.required) errors[fileRule.name] = `Please attach your ${fileRule.label.toLowerCase()} (PDF or Word).`;
    } else {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!FILE_RULES.extensions.includes(ext)) errors[fileRule.name] = 'Please attach a PDF or Word document.';
      else if (file.size > FILE_RULES.maxBytes) errors[fileRule.name] = 'This file is larger than 5 MB. Please attach a smaller file.';
    }
  }
  if (!extra.consent) errors.consent = 'Please confirm you agree so we can reply to you.';
  return errors;
}

/**
 * Verifies a file's real type from its first bytes (not its name).
 * @param {Uint8Array} bytes
 * @returns {'pdf'|'docx'|'doc'|null}
 */
export function sniffDocument(bytes) {
  const b = (/** @type {number} */ i) => bytes[i];
  if (b(0) === 0x25 && b(1) === 0x50 && b(2) === 0x44 && b(3) === 0x46 && b(4) === 0x2d) return 'pdf'; // %PDF-
  if (b(0) === 0x50 && b(1) === 0x4b && b(2) === 0x03 && b(3) === 0x04) return 'docx'; // ZIP (OOXML)
  if (b(0) === 0xd0 && b(1) === 0xcf && b(2) === 0x11 && b(3) === 0xe0) return 'doc'; // OLE2
  return null;
}
