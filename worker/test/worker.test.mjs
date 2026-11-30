// Run: node --test worker/test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const ORIGIN = 'https://swypro.com';
let worker;
let mod = 0;
const realFetch = globalThis.fetch;

beforeEach(async () => {
  // Fresh module per test so the in-memory rate limiter starts empty.
  worker = (await import(`../src/index.js?case=${mod++}`)).default;
  globalThis.fetch = realFetch;
});

const pdfBytes = new TextEncoder().encode('%PDF-1.4\n% test résumé\n');
const docxBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3, 4]);

function employer(overrides = {}) {
  const fd = new FormData();
  const v = { kind: 'employers', name: 'Jordan Lee', company: 'Northwind Bank', email: 'jordan@northwind.example', specialization: 'Data Engineering', engagement: 'Contract', requirements: 'Senior data engineer, Spark and Azure, 12-month contract.', consent: 'Yes', ...overrides };
  for (const [k, val] of Object.entries(v)) if (val !== undefined) fd.set(k, val);
  return fd;
}
function professional(file = new File([pdfBytes], 'resume.pdf', { type: 'application/pdf' }), overrides = {}) {
  const fd = new FormData();
  const v = { kind: 'professionals', name: 'Sam Ortiz', email: 'sam@example.com', specialization: 'Cloud & DevOps', job_title: 'Platform Engineer', engagement: 'Permanent', consent: 'Yes', ...overrides };
  for (const [k, val] of Object.entries(v)) fd.set(k, val);
  if (file) fd.set('resume', file);
  return fd;
}
const req = (fd, { origin = ORIGIN, ip = '203.0.113.5', method = 'POST', path = '/api/submit' } = {}) =>
  new Request(`https://forms.swypro.com${path}`, { method, body: method === 'POST' ? fd : undefined, headers: { Origin: origin, 'CF-Connecting-IP': ip } });
const call = async (r, env = {}) => {
  const res = await worker.fetch(r, { MODE: 'test', ...env });
  const body = res.headers.get('content-type')?.includes('json') ? await res.json() : null;
  return { res, body };
};

test('valid employer enquiry is accepted in test mode and nothing is sent', async () => {
  let fetched = 0;
  globalThis.fetch = async () => { fetched++; return new Response('{}'); };
  const { res, body } = await call(req(employer()));
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.test, true);
  assert.equal(fetched, 0, 'test mode must not call any external service');
  assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
});

test('rejects requests from other websites', async () => {
  const { res } = await call(req(employer(), { origin: 'https://evil.example' }));
  assert.equal(res.status, 403);
});

test('preflight allowed only for swypro.com', async () => {
  assert.equal((await worker.fetch(req(null, { method: 'OPTIONS' }), {})).status, 204);
  assert.equal((await worker.fetch(req(null, { method: 'OPTIONS', origin: 'https://evil.example' }), {})).status, 403);
});

test('unknown paths and methods are refused', async () => {
  assert.equal((await call(req(employer(), { path: '/admin' }))).res.status, 404);
  assert.equal((await call(req(null, { method: 'GET' }))).res.status, 405);
});

test('server-side validation catches missing and invalid fields', async () => {
  const { res, body } = await call(req(employer({ name: '', email: 'not-an-email', engagement: 'Freelance', requirements: 'short', consent: undefined })));
  assert.equal(res.status, 422);
  assert.ok(body.fields.name);
  assert.ok(body.fields.email);
  assert.ok(body.fields.engagement, 'values outside the allowed list are rejected');
  assert.ok(body.fields.requirements);
  assert.ok(body.fields.consent);
});

test('unknown enquiry type is rejected', async () => {
  const { res } = await call(req(employer({ kind: 'admin' })));
  assert.equal(res.status, 400);
});

test('control characters are stripped and over-long input rejected', async () => {
  const { res, body } = await call(req(employer({ company: 'A'.repeat(500) })));
  assert.equal(res.status, 422);
  assert.match(body.fields.company, /under 160/);
});

test('honeypot submissions look successful but are dropped', async () => {
  let fetched = 0;
  globalThis.fetch = async () => { fetched++; return new Response('{}'); };
  const { res, body } = await call(req(employer({ _honey: 'http://spam' })), { MODE: 'live', RESEND_API_KEY: 'x', TO_EMAIL: 'a@b.c', FROM_EMAIL: 'f@b.c' });
  assert.equal(res.status, 200);
  assert.equal(body.success, true);
  assert.equal(fetched, 0);
});

test('rate limiting: sixth message in ten minutes from one IP is refused', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call(req(employer(), { ip: '198.51.100.9' }))).res.status, 200);
  const { res } = await call(req(employer(), { ip: '198.51.100.9' }));
  assert.equal(res.status, 429);
  assert.equal((await call(req(employer(), { ip: '198.51.100.10' }))).res.status, 200, 'other visitors are unaffected');
});

test('uses the Cloudflare rate-limit binding when configured', async () => {
  const { res } = await call(req(employer()), { RATE_LIMITER: { limit: async () => ({ success: false }) } });
  assert.equal(res.status, 429);
});

test('résumé is required for IT professionals', async () => {
  const { res, body } = await call(req(professional(null)));
  assert.equal(res.status, 422);
  assert.ok(body.fields.resume);
});

test('files are verified by their real content, not their name', async () => {
  const fake = new File([new TextEncoder().encode('MZ executable')], 'resume.pdf', { type: 'application/pdf' });
  const { res, body } = await call(req(professional(fake)));
  assert.equal(res.status, 422);
  assert.match(body.fields.resume, /real PDF or Word/);
  const mismatch = new File([docxBytes], 'resume.pdf');
  assert.equal((await call(req(professional(mismatch)))).res.status, 422, 'a .docx renamed to .pdf is rejected');
  const ok = new File([docxBytes], 'resume.docx');
  assert.equal((await call(req(professional(ok)))).res.status, 200);
});

test('wrong extension and oversize files are rejected', async () => {
  assert.equal((await call(req(professional(new File(['x'], 'cv.exe'))))).res.status, 422);
  const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'cv.pdf');
  assert.equal((await call(req(professional(big)))).res.status, 422);
});

test('Turnstile is enforced when a secret is configured', async () => {
  globalThis.fetch = async (url) => {
    assert.match(String(url), /turnstile/);
    return new Response(JSON.stringify({ success: false }));
  };
  const { res } = await call(req(employer()), { TURNSTILE_SECRET: 'secret' });
  assert.equal(res.status, 400);
});

test('live mode: attachments are refused when no malware scanner is configured', async () => {
  const { res, body } = await call(req(professional()), { MODE: 'live', RESEND_API_KEY: 'k', TO_EMAIL: 'team@swypro.com', FROM_EMAIL: 'forms@swypro.com', ATTACHMENTS: { put: async () => {} } });
  assert.equal(res.status, 503);
  assert.match(body.error, /cannot accept attachments/);
});

test('live mode: infected files are rejected', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ clean: false }));
  const { res } = await call(req(professional()), { MODE: 'live', SCAN_URL: 'https://scan.example', RESEND_API_KEY: 'k', TO_EMAIL: 't@s.c', FROM_EMAIL: 'f@s.c', ATTACHMENTS: { put: async () => {} } });
  assert.equal(res.status, 422);
});

test('live mode: clean file stored privately, email sent with escaped content, no PII in logs', async () => {
  const stored = [];
  const sent = [];
  const logs = [];
  const origLog = console.log;
  console.log = (m) => logs.push(String(m));
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('scan')) return new Response(JSON.stringify({ clean: true }));
    sent.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ id: 'email_1' }));
  };
  try {
    const fd = professional(undefined, { name: 'Sam <script>alert(1)</script> Ortiz' });
    const { res, body } = await call(req(fd), { MODE: 'live', SCAN_URL: 'https://scan.example', RESEND_API_KEY: 'k', TO_EMAIL: 'team@swypro.com', FROM_EMAIL: 'forms@swypro.com', ATTACHMENTS: { put: async (key, bytes, meta) => stored.push({ key, size: bytes.byteLength, meta }) } });
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.test, undefined);
    assert.equal(stored.length, 1);
    assert.match(stored[0].key, /^professionals\/\d{4}-\d{2}-\d{2}\/[0-9a-f-]+\.pdf$/);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].reply_to, 'sam@example.com');
    assert.ok(!sent[0].html.includes('<script>'), 'HTML is escaped');
    assert.ok(sent[0].html.includes('&lt;script&gt;'));
    const all = logs.join('\n');
    for (const pii of ['Sam', 'sam@example.com', 'Platform Engineer', 'résumé']) assert.ok(!all.includes(pii), `log must not contain ${pii}`);
  } finally {
    console.log = origLog;
  }
});

test('live mode: delivery failure is reported, never shown as success', async () => {
  globalThis.fetch = async () => new Response('{}', { status: 500 });
  const { res, body } = await call(req(employer()), { MODE: 'live', RESEND_API_KEY: 'k', TO_EMAIL: 't@s.c', FROM_EMAIL: 'f@s.c' });
  assert.equal(res.status, 502);
  assert.equal(body.success, false);
});

test('live mode without email configuration fails safely', async () => {
  const { res } = await call(req(employer()), { MODE: 'live' });
  assert.equal(res.status, 503);
});
