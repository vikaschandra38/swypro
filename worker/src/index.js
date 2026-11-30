/**
 * Swypro forms Worker (Cloudflare Workers).
 *
 * POST /api/submit  (multipart/form-data from swypro.com)
 *   1. Origin allow-list (CORS)        6. Server-side validation (shared schema)
 *   2. Size and content-type limits    7. File checks: size, extension, real file signature
 *   3. Rate limiting per IP            8. Malware scan hook (required before live attachments)
 *   4. Honeypot spam trap              9. MODE=test: stop here, send nothing
 *   5. Optional Turnstile check       10. MODE=live: store file privately (R2), email the team (Resend)
 *
 * Never logs personal information or file contents: logs carry only an id,
 * the enquiry kind and an outcome code.
 */
import { FIELDS, FILES, FILE_RULES, ENQUIRY_TYPES, validateEnquiry, sniffDocument, clean } from '../../src/shared/form-schema.js';

const MAX_BODY = 6 * 1024 * 1024; // 5 MB file + form fields
const MIME = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const RATE = { limit: 5, windowMs: 10 * 60 * 1000 };
/** Fallback limiter (per Worker instance) used when no rate-limit binding is configured. */
const memoryHits = new Map();

/** @param {number} status @param {object} body @param {Record<string,string>} [headers] */
const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
  });

const log = (event, data = {}) => console.log(JSON.stringify({ event, ...data }));

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const safeName = (name) => String(name).replace(/[^\w.\- ]+/g, '_').slice(0, 120) || 'file';

async function allow(env, key) {
  if (env.RATE_LIMITER?.limit) {
    const { success } = await env.RATE_LIMITER.limit({ key });
    return success;
  }
  const now = Date.now();
  const hits = (memoryHits.get(key) || []).filter((t) => now - t < RATE.windowMs);
  if (hits.length >= RATE.limit) return false;
  hits.push(now);
  memoryHits.set(key, hits);
  return true;
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const body = new FormData();
  body.set('secret', env.TURNSTILE_SECRET);
  body.set('response', String(token));
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = await r.json();
    return !!data.success;
  } catch {
    return false;
  }
}

/**
 * Malware scanning hook. Returns 'clean' | 'infected' | 'unavailable' | 'skipped'.
 * Configure SCAN_URL (+ SCAN_TOKEN) to call a scanning service that answers {"clean": true|false}.
 * Without a scanner, live attachments are refused unless ALLOW_UNSCANNED="true" is set deliberately.
 */
async function scanFile(env, bytes, name) {
  if (env.SCAN_URL) {
    try {
      const r = await fetch(env.SCAN_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/octet-stream', 'x-filename': safeName(name), ...(env.SCAN_TOKEN ? { authorization: `Bearer ${env.SCAN_TOKEN}` } : {}) },
        body: bytes,
      });
      if (!r.ok) return 'unavailable';
      const data = await r.json();
      return data.clean === true ? 'clean' : 'infected';
    } catch {
      return 'unavailable';
    }
  }
  return env.ALLOW_UNSCANNED === 'true' ? 'skipped' : 'unavailable';
}

function renderEmail(kind, values, fileKey, id) {
  const rows = FIELDS[kind]
    .filter((f) => values[f.name])
    .map((f) => `<tr><th align="left" style="padding:6px 12px 6px 0;vertical-align:top">${escapeHtml(f.label)}</th><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(values[f.name])}</td></tr>`)
    .join('');
  const fileRow = fileKey ? `<tr><th align="left" style="padding:6px 12px 6px 0">Attachment</th><td>Stored privately: ${escapeHtml(fileKey)}</td></tr>` : '';
  const topic = values.topic ? `<tr><th align="left" style="padding:6px 12px 6px 0">Came from</th><td>${escapeHtml(values.topic)}</td></tr>` : '';
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111"><h2 style="font-size:18px">${escapeHtml(ENQUIRY_TYPES[kind])} enquiry from swypro.com</h2><table>${rows}${topic}${fileRow}</table><p style="color:#666;font-size:12px">Reference ${escapeHtml(id)}</p></div>`;
  const text = FIELDS[kind].filter((f) => values[f.name]).map((f) => `${f.label}: ${values[f.name]}`).join('\n') + (fileKey ? `\nAttachment: ${fileKey}` : '') + `\nReference: ${id}`;
  return { html, text };
}

export default {
  /** @param {Request} request @param {any} env */
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || 'https://swypro.com').split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin) ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {};

    if (request.method === 'OPTIONS') {
      if (!cors['access-control-allow-origin']) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'Accept', 'access-control-max-age': '86400' } });
    }
    if (url.pathname !== '/api/submit') return json(404, { success: false, error: 'Not found.' }, cors);
    if (request.method !== 'POST') return json(405, { success: false, error: 'Method not allowed.' }, { ...cors, allow: 'POST' });
    if (!cors['access-control-allow-origin']) return json(403, { success: false, error: 'This form can only be used from swypro.com.' });

    const length = Number(request.headers.get('content-length') || 0);
    if (length > MAX_BODY) return json(413, { success: false, error: 'Your submission is too large. Attachments must be 5 MB or smaller.' }, cors);
    const type = request.headers.get('content-type') || '';
    if (!type.startsWith('multipart/form-data') && !type.startsWith('application/x-www-form-urlencoded')) {
      return json(415, { success: false, error: 'Unsupported submission format.' }, cors);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!(await allow(env, ip))) {
      log('rate_limited');
      return json(429, { success: false, error: 'Too many messages. Please wait a few minutes and try again.' }, { ...cors, 'retry-after': '600' });
    }

    let fd;
    try {
      fd = await request.formData();
    } catch {
      return json(400, { success: false, error: 'We could not read your submission.' }, cors);
    }

    const id = crypto.randomUUID();
    if (clean(fd.get('_honey'))) {
      log('spam_trap', { id });
      return json(200, { success: true, id }, cors); // look normal to bots
    }
    if (!(await verifyTurnstile(env, fd.get('cf-turnstile-response'), ip))) {
      log('turnstile_failed', { id });
      return json(400, { success: false, error: 'Please complete the security check and try again.' }, cors);
    }

    const kind = clean(fd.get('kind'));
    if (!Object.prototype.hasOwnProperty.call(FIELDS, kind)) return json(400, { success: false, error: 'Unknown enquiry type.' }, cors);

    /** @type {Record<string,string>} */
    const values = {};
    for (const f of FIELDS[kind]) values[f.name] = clean(fd.get(f.name), f.max > 400);
    values.topic = clean(fd.get('topic')).slice(0, 80);

    const rule = FILES[kind];
    const raw = rule ? fd.get(rule.name) : null;
    const file = raw && typeof raw === 'object' && 'arrayBuffer' in raw && raw.size ? /** @type {File} */ (raw) : null;
    const errors = validateEnquiry(kind, values, file ? { name: file.name, size: file.size } : null, { consent: clean(fd.get('consent')) === 'Yes' });
    if (Object.keys(errors).length) {
      log('invalid', { id, kind, fields: Object.keys(errors) });
      return json(422, { success: false, error: 'Please check the highlighted fields.', fields: errors }, cors);
    }

    let attachment = null;
    if (file && rule) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.byteLength > FILE_RULES.maxBytes) return json(413, { success: false, error: 'Attachments must be 5 MB or smaller.' }, cors);
      const real = sniffDocument(bytes);
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (!real || real !== ext) {
        log('file_rejected', { id, kind, reason: 'signature' });
        return json(422, { success: false, error: 'Please check the highlighted fields.', fields: { [rule.name]: 'This file does not look like a real PDF or Word document.' } }, cors);
      }
      attachment = { bytes, ext: real, name: safeName(file.name) };
    }

    if ((env.MODE || 'test') !== 'live') {
      log('accepted_test_mode', { id, kind, attachment: !!attachment });
      return json(200, { success: true, test: true, id }, cors);
    }

    let fileKey = null;
    if (attachment) {
      const scan = await scanFile(env, attachment.bytes, attachment.name);
      if (scan === 'infected') {
        log('file_rejected', { id, kind, reason: 'malware' });
        return json(422, { success: false, error: 'This file could not be accepted.', fields: { [rule.name]: 'This file could not be accepted. Please attach a different copy.' } }, cors);
      }
      if (scan === 'unavailable') {
        log('scan_unavailable', { id, kind });
        return json(503, { success: false, error: 'We cannot accept attachments at the moment. Please email your file to info@swypro.com.' }, cors);
      }
      if (!env.ATTACHMENTS) return json(503, { success: false, error: 'We cannot accept attachments at the moment. Please email your file to info@swypro.com.' }, cors);
      fileKey = `${kind}/${new Date().toISOString().slice(0, 10)}/${id}.${attachment.ext}`;
      await env.ATTACHMENTS.put(fileKey, attachment.bytes, { httpMetadata: { contentType: MIME[attachment.ext] }, customMetadata: { originalName: attachment.name, scan } });
    }

    if (!env.RESEND_API_KEY || !env.TO_EMAIL || !env.FROM_EMAIL) {
      log('not_configured', { id });
      return json(503, { success: false, error: 'Our message service is not available right now. Please email info@swypro.com.' }, cors);
    }
    const { html, text } = renderEmail(kind, values, fileKey, id);
    const subject = `Swypro website: ${ENQUIRY_TYPES[kind]} enquiry`;
    let res;
    try {
      res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: env.FROM_EMAIL, to: [env.TO_EMAIL], reply_to: values.email, subject, html, text }),
      });
    } catch {
      res = null;
    }
    if (!res || !res.ok) {
      log('delivery_failed', { id, kind, status: res ? res.status : 0 });
      return json(502, { success: false, error: 'We could not deliver your message. Please try again or email info@swypro.com.' }, cors);
    }
    log('delivered', { id, kind, attachment: !!fileKey });
    return json(200, { success: true, id }, cors);
  },
};
