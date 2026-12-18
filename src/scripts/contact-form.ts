/**
 * Contact page behaviour: audience switching, URL context, validation
 * (shared with the server), submission and honest result states.
 */
import { sendToSwypro } from './send';
import { validateEnquiry, ENQUIRY_TYPES, SPECIALIZATIONS, FILES } from '../shared/form-schema.js';

type Kind = keyof typeof ENQUIRY_TYPES;

const SOLUTION_TO_ENGAGEMENT: Record<string, string> = {
  'Contract IT Staffing': 'Contract',
  'Permanent Recruitment': 'Permanent',
  'Contract-to-Hire': 'Contract-to-hire',
};

export function initContactForm() {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  if (!form) return;
  // Read at submit time so the configured mode always wins.
  const endpoint = () => form.dataset.endpoint ?? '';
  const mode = () => form.dataset.mode ?? 'test';
  const done = document.querySelector<HTMLElement>('[data-form-done]')!;
  const errBox = form.querySelector<HTMLElement>('[data-form-error]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = form.querySelector<HTMLElement>('[data-submit-label]')!;
  const topicInput = form.querySelector<HTMLInputElement>('[data-topic]')!;
  const groups = Array.from(form.querySelectorAll<HTMLElement>('[data-group]'));

  const kind = (): Kind => (form.querySelector<HTMLInputElement>('input[name="enquiry_type"]:checked')?.value as Kind) ?? 'employers';
  const group = (k: Kind = kind()) => groups.find((g) => g.dataset.group === k)!;
  const field = (name: string) => group().querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${name}"]`);

  const sync = () => {
    const k = kind();
    for (const g of groups) {
      const on = g.dataset.group === k;
      g.hidden = !on;
      g.querySelectorAll<HTMLInputElement>('input, select, textarea').forEach((el) => (el.disabled = !on));
    }
  };

  // Carry context from the page the visitor came from.
  const params = new URLSearchParams(location.search);
  const preset = params.get('for');
  if (preset && preset in ENQUIRY_TYPES) {
    const r = form.querySelector<HTMLInputElement>(`input[name="enquiry_type"][value="${preset}"]`);
    if (r) r.checked = true;
  }
  sync();
  const topic = (params.get('topic') ?? '').slice(0, 80);
  if (topic) {
    topicInput.value = topic;
    if (SPECIALIZATIONS.includes(topic)) {
      const s = field('specialization');
      if (s) s.value = topic;
    } else if (topic in SOLUTION_TO_ENGAGEMENT) {
      const e = field('engagement');
      if (e) e.value = SOLUTION_TO_ENGAGEMENT[topic];
    } else if (topic === 'MSP & VMS Partnerships') {
      const p = field('partnership_type');
      if (p) p.value = 'MSP or VMS program';
    }
  }

  // Applying from a job page: name the role in the email and show it on the form.
  const job = (params.get('job') ?? '').trim().slice(0, 66);
  if (job) {
    topicInput.value = 'Application: ' + job;
    const note = form.querySelector<HTMLElement>('[data-job-note]');
    if (note) {
      note.textContent = 'Applying for: ' + job;
      note.hidden = false;
    }
  }

  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'enquiry_type') {
      clearErrors();
      sync();
    }
  });

  const errEl = (name: string) => {
    const el = name === 'consent' ? form.querySelector<HTMLElement>('#f-consent') : field(name);
    return { el, out: el ? form.querySelector<HTMLElement>(`#${el.id}-err`) : null };
  };
  const clearErrors = () => {
    form.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => el.setAttribute('aria-invalid', 'false'));
    form.querySelectorAll<HTMLElement>('.field__err').forEach((p) => { p.textContent = ''; p.hidden = true; });
  };

  const collect = () => {
    const values: Record<string, string> = {};
    group().querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input:not([type=file]), select, textarea').forEach((el) => (values[el.name] = el.value));
    const rule = FILES[kind()];
    const fileInput = rule ? group().querySelector<HTMLInputElement>(`input[name="${rule.name}"]`) : null;
    const file = fileInput?.files?.[0] ?? null;
    return { values, file };
  };

  const validate = (): string | null => {
    const { values, file } = collect();
    const consent = form.querySelector<HTMLInputElement>('#f-consent')!.checked;
    const errors = validateEnquiry(kind(), values, file ? { name: file.name, size: file.size } : null, { consent });
    clearErrors();
    let first: string | null = null;
    for (const [name, msg] of Object.entries(errors)) {
      const { el, out } = errEl(name);
      if (!el) continue;
      el.setAttribute('aria-invalid', 'true');
      if (out) {
        out.textContent = msg;
        out.hidden = false;
        const ids = new Set((el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
        ids.add(out.id);
        el.setAttribute('aria-describedby', [...ids].join(' '));
      }
      first ??= el.id;
    }
    return first;
  };

  form.addEventListener('input', (e) => {
    if ((e.target as HTMLElement).getAttribute('aria-invalid') === 'true') validate();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const firstBad = validate();
    if (firstBad) {
      form.querySelector<HTMLElement>('#' + firstBad)?.focus();
      return;
    }
    const fd = new FormData(form);
    if (String(fd.get('_honey') ?? '')) return; // bot: silently ignore
    const k = kind();
    const label = ENQUIRY_TYPES[k];
    const company = String(fd.get('company') ?? fd.get('organization') ?? '').trim();
    const focus = job && k === 'professionals' ? 'Application: ' + job : String(fd.get('specialization') ?? fd.get('partnership_type') ?? '');
    fd.set('kind', k);
    fd.set('enquiry_type', label);
    fd.set('_subject', `Swypro website: ${label} enquiry${focus ? ` · ${focus}` : ''}${company ? ` · ${company}` : ''}`);
    fd.delete('_next');
    if (!fd.get('topic')) fd.delete('topic');
    // File handling: drop empty file inputs; FormSubmit expects the field name "attachment".
    for (const name of ['resume', 'job_description']) {
      const f = fd.get(name);
      if (!(f instanceof File)) continue;
      fd.delete(name);
      if (f.size) fd.append(mode() === 'formsubmit' ? 'attachment' : name, f, f.name);
    }
    if (mode() === 'worker') {
      fd.delete('_template');
      fd.delete('_captcha');
    }

    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Sending…';
    // The mail relay can be slow; say so rather than leave people wondering.
    const slow = setTimeout(() => (submitLabel.textContent = 'Still sending, this can take up to a minute…'), 6000);
    try {
      const result = await sendToSwypro(endpoint(), fd);
      const first = String(fd.get('name') ?? '').trim().split(/\s+/)[0] || 'there';
      const email = String(fd.get('email') ?? '').trim();
      done.classList.toggle('is-test', result.test);
      done.querySelector('[data-done-name]')!.textContent = first;
      const text = done.querySelector<HTMLElement>('[data-done-text]')!;
      if (result.test) {
        text.textContent = 'Test mode: your enquiry passed every check, but nothing was sent. On the live site it would go to the Swypro team, who would reply to ' + email + '.';
      } else {
        text.textContent = 'Your enquiry has reached the Swypro team. We will reply to ';
        const strong = document.createElement('strong');
        strong.textContent = email;
        text.append(strong, '.');
      }
      form.hidden = true;
      done.hidden = false;
      done.focus();
      form.reset();
      sync();
    } catch (err) {
      errBox.replaceChildren((err as Error).message + ' You can also email us directly at ');
      const a = document.createElement('a');
      a.href = 'mailto:info@swypro.com';
      a.textContent = 'info@swypro.com';
      errBox.append(a, '.');
      errBox.hidden = false;
    } finally {
      clearTimeout(slow);
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submitLabel.textContent = 'Send enquiry';
    }
  });

  done.querySelector('[data-form-again]')?.addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    group().querySelector<HTMLElement>('input, select, textarea')?.focus();
  });
}
