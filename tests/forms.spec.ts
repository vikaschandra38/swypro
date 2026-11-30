import { test, expect, type Page, type Request } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const API = 'https://forms.swypro.test/api/submit';
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/swypro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

mkdirSync('test-results/fixtures', { recursive: true });
const pdf = 'test-results/fixtures/resume.pdf';
const txt = 'test-results/fixtures/notes.txt';
const big = 'test-results/fixtures/big.pdf';
writeFileSync(pdf, '%PDF-1.4 test résumé');
writeFileSync(txt, 'plain text');
writeFileSync(big, Buffer.alloc(5 * 1024 * 1024 + 10, 1));

/** Switch the page to "worker" mode against a mocked endpoint and record requests. */
async function liveMock(page: Page, reply: { status?: number; body?: object; abort?: boolean; delay?: number } = {}) {
  const calls: Request[] = [];
  await page.route(API, async (route) => {
    calls.push(route.request());
    if (reply.delay) await new Promise((r) => setTimeout(r, reply.delay));
    if (reply.abort) return route.abort('failed');
    await route.fulfill({ status: reply.status ?? 200, contentType: 'application/json', body: JSON.stringify(reply.body ?? { success: true, id: 'abc' }) });
  });
  await page.evaluate((api) => {
    const f = document.querySelector<HTMLFormElement>('#contact-form')!;
    f.dataset.endpoint = api;
    f.dataset.mode = 'worker';
  }, API);
  return calls;
}
const g = (page: Page, kind: string) => page.locator(`[data-group="${kind}"]`);
const pick = (page: Page, kind: string) => page.locator(`input[name="enquiry_type"][value="${kind}"]`).check({ force: true });
const send = (page: Page) => page.getByRole('button', { name: /Send enquiry|Sending/ }).click();

async function fillEmployer(page: Page) {
  const e = g(page, 'employers');
  await e.getByLabel('Full name').fill('Jordan Lee');
  await e.getByLabel('Company').fill('Northwind Bank');
  await e.getByLabel('Business email').fill('jordan.lee@northwind.example');
  await e.getByLabel('Technology specialization').selectOption('Data Engineering');
  await e.getByLabel('Engagement type').selectOption('Contract');
  await e.getByLabel('Hiring requirements').fill('Senior data engineer, Spark and Azure, 12-month contract in Toronto.');
  await page.locator('#f-consent').check();
}
async function fillProfessional(page: Page, file: string | null = pdf) {
  await pick(page, 'professionals');
  const p = g(page, 'professionals');
  await p.getByLabel('Full name').fill('Sam Ortiz');
  await p.getByLabel('Email').fill('sam@example.com');
  await p.getByLabel('Technology specialization').selectOption('Cloud & DevOps');
  await p.getByLabel('Current job title').fill('Platform Engineer');
  await p.getByLabel('Preferred engagement').selectOption('Permanent');
  if (file) await p.locator('input[name="resume"]').setInputFiles(file);
  await page.locator('#f-consent').check();
}
async function fillPartner(page: Page) {
  await pick(page, 'partners');
  const p = g(page, 'partners');
  await p.getByLabel('Full name').fill('Alex Chen');
  await p.getByLabel('Organization').fill('Maple MSP');
  await p.getByLabel('Business email').fill('alex@maplemsp.example');
  await p.getByLabel('Partnership type').selectOption('MSP or VMS program');
  await p.getByLabel('Technology supply requirements').fill('Java and cloud contractors for a national VMS program, 10 roles a quarter.');
  await page.locator('#f-consent').check();
}

test.describe('No dead or unfinished elements on the site', () => {
  test('no button-style link uses mailto (they do nothing without a desktop mail app)', async ({ page }) => {
    const offenders: string[] = [];
    for (const p of pages) {
      await page.goto(p);
      const bad = await page.$$eval('a.btn[href^="mailto:"], a.link-arrow[href^="mailto:"]', (as) => as.map((a) => a.textContent?.trim()));
      bad.forEach((b) => offenders.push(`${p}: ${b}`));
    }
    expect(offenders).toEqual([]);
  });

  test('no internal notes, drafts or placeholders in the shipped HTML', async ({ request }) => {
    const found: string[] = [];
    for (const p of pages) {
      const html = await (await request.get(p)).text();
      for (const bad of [/founder review/i, /content needed/i, /to be decided/i, /to be confirmed/i, /\bTODO\b/, /\bFIXME\b/, /lorem ipsum/i, /Draft version/i, /review-note/, /placeholder__tag/]) {
        if (bad.test(html)) found.push(`${p}: ${bad}`);
      }
    }
    expect(found).toEqual([]);
  });
});

test.describe('Call-to-action buttons reach the right form with context', () => {
  const cases = [
    { from: '/partnerships/partner/', name: /Start a partnership conversation/, who: 'partners' },
    { from: '/partnerships/msp-vms/', name: /Contact our supplier team/, who: 'partners', field: ['partnership_type', 'MSP or VMS program'] },
    { from: '/careers/', name: /Send your résumé/, who: 'professionals' },
    { from: '/', name: /Send your résumé/, who: 'professionals' },
    { from: '/', name: /I’m hiring/, who: 'employers' },
    { from: '/', name: /I’m an IT professional/, who: null },
    { from: '/expertise/cybersecurity/', name: /Hire cybersecurity talent/, who: 'employers', field: ['specialization', 'Cybersecurity'] },
    { from: '/solutions/contract-to-hire/', name: /Discuss a requirement/, who: 'employers', field: ['engagement', 'Contract-to-hire'] },
    { from: '/industries/insurance/', name: /Start a hiring conversation/, who: 'employers', topic: 'Insurance' },
    { from: '/partnerships/supplier-capability/', name: /Request supplier documents/, who: 'partners' },
  ];
  for (const c of cases) {
    test(`${c.from} → "${c.name.source}"`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(c.from);
      await page.locator('main').getByRole('link', { name: c.name }).first().click();
      if (!c.who) {
        await expect(page).toHaveURL(/\/careers\/$/);
        return;
      }
      await expect(page).toHaveURL(/\/contact\/\?for=/);
      await expect(page.locator(`input[name="enquiry_type"][value="${c.who}"]`)).toBeChecked();
      await expect(g(page, c.who)).toBeVisible();
      if (c.field) await expect(g(page, c.who).locator(`[name="${c.field[0]}"]`)).toHaveValue(c.field[1]);
      if (c.topic) await expect(page.locator('[data-topic]')).toHaveValue(c.topic);
      await expect(page.locator('#contact-form')).toBeInViewport();
    });
  }

  test('supplier statement: PDF download and print both work', async ({ page }) => {
    await page.goto('/partnerships/supplier-capability/');
    const dl = page.getByRole('link', { name: 'Download PDF' });
    const res = await page.request.get((await dl.getAttribute('href'))!);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('pdf');
    await page.evaluate(() => { (window as any).__printed = 0; window.print = () => { (window as any).__printed++; }; });
    await page.getByRole('button', { name: 'Print' }).click();
    expect(await page.evaluate(() => (window as any).__printed)).toBe(1);
  });
});

test.describe('Contact form: three audiences', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact/');
  });

  test('switching audience shows only that audience’s fields', async ({ page }) => {
    await expect(g(page, 'employers')).toBeVisible();
    await expect(g(page, 'professionals')).toBeHidden();
    await pick(page, 'professionals');
    await expect(g(page, 'professionals')).toBeVisible();
    await expect(g(page, 'employers')).toBeHidden();
    await expect(g(page, 'professionals').getByLabel(/Résumé/)).toBeVisible();
    await pick(page, 'partners');
    await expect(g(page, 'partners').getByLabel('Partnership type')).toBeVisible();
    await expect(g(page, 'partners').getByLabel('Geographic coverage')).toBeVisible();
  });

  test('test mode is clearly labelled and sends nothing', async ({ page }) => {
    let network = 0;
    page.on('request', (r) => { if (r.method() === 'POST') network++; });
    await expect(page.locator('[data-testmode]')).toContainText('Test mode');
    await fillEmployer(page);
    await send(page);
    await expect(page.locator('[data-form-done]')).toBeVisible();
    await expect(page.locator('[data-form-done]')).toContainText('nothing was sent');
    expect(network).toBe(0);
  });

  test('employer: empty submit shows each required error and focuses the first', async ({ page }) => {
    const calls = await liveMock(page);
    await send(page);
    const e = g(page, 'employers');
    for (const id of ['name', 'company', 'email', 'specialization', 'engagement', 'requirements']) {
      await expect(page.locator(`#f-employers-${id}-err`)).toBeVisible();
    }
    await expect(page.locator('#f-consent-err')).toBeVisible();
    await expect(e.getByLabel('Full name')).toBeFocused();
    await expect(e.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
    expect(calls.length).toBe(0);
  });

  test('employer: invalid email, phone and short requirements are rejected; errors clear when fixed', async ({ page }) => {
    const calls = await liveMock(page);
    await fillEmployer(page);
    const e = g(page, 'employers');
    await e.getByLabel('Business email').fill('jordan@nowhere');
    await e.getByLabel('Phone').fill('abc');
    await e.getByLabel('Hiring requirements').fill('too short');
    await send(page);
    await expect(page.locator('#f-employers-email-err')).toContainText('valid email');
    await expect(page.locator('#f-employers-phone-err')).toContainText('valid phone');
    await expect(page.locator('#f-employers-requirements-err')).toContainText('more detail');
    await e.getByLabel('Business email').fill('jordan@example.com');
    await expect(page.locator('#f-employers-email-err')).toBeHidden();
    expect(calls.length).toBe(0);
  });

  test('employer: delivered with the right fields, optional job description attached', async ({ page }) => {
    const calls = await liveMock(page);
    await fillEmployer(page);
    const e = g(page, 'employers');
    await e.getByLabel('Work location').fill('Toronto, hybrid');
    await e.getByLabel('Expected timeline').selectOption('Within 1 month');
    await e.locator('input[name="job_description"]').setInputFiles(pdf);
    await send(page);
    await expect(page.locator('[data-form-done]')).toContainText('Thank you, Jordan');
    await expect(page.locator('[data-form-done]')).toContainText('has reached the Swypro team');
    expect(calls.length).toBe(1);
    const body = calls[0].postDataBuffer()!.toString('latin1');
    for (const s of ['name="kind"', 'employers', 'Northwind Bank', 'Data Engineering', 'Within 1 month', 'filename="resume.pdf"', 'name="job_description"']) expect(body).toContain(s);
    for (const s of ['name="organization"', 'name="job_title"', 'name="_template"']) expect(body).not.toContain(s);
  });

  test('IT professional: résumé is required and delivered', async ({ page }) => {
    const calls = await liveMock(page);
    await fillProfessional(page, null);
    await send(page);
    await expect(page.locator('#f-professionals-resume-err')).toContainText('attach your résumé');
    await g(page, 'professionals').locator('input[name="resume"]').setInputFiles(pdf);
    await send(page);
    await expect(page.locator('[data-form-done]')).toBeVisible();
    const body = calls[0].postDataBuffer()!.toString('latin1');
    expect(body).toContain('name="resume"; filename="resume.pdf"');
    expect(body).toContain('Platform Engineer');
  });

  test('IT professional: wrong file type and files over 5 MB are rejected', async ({ page }) => {
    const calls = await liveMock(page);
    await fillProfessional(page, txt);
    await send(page);
    await expect(page.locator('#f-professionals-resume-err')).toContainText('PDF or Word');
    await g(page, 'professionals').locator('input[name="resume"]').setInputFiles(big);
    await send(page);
    await expect(page.locator('#f-professionals-resume-err')).toContainText('larger than 5 MB');
    expect(calls.length).toBe(0);
  });

  test('partner: delivered with partnership details', async ({ page }) => {
    const calls = await liveMock(page);
    await fillPartner(page);
    await g(page, 'partners').getByLabel('Geographic coverage').fill('Ontario and national');
    await send(page);
    await expect(page.locator('[data-form-done]')).toBeVisible();
    const body = calls[0].postDataBuffer()!.toString('latin1');
    for (const s of ['partners', 'Maple MSP', 'MSP or VMS program', 'Ontario and national']) expect(body).toContain(s);
  });

  test('server validation errors and rate limiting are shown honestly', async ({ page }) => {
    await liveMock(page, { status: 429, body: { success: false } });
    await fillEmployer(page);
    await send(page);
    await expect(page.locator('[data-form-error]')).toContainText('Too many messages');
    await expect(page.locator('[data-form-done]')).toBeHidden();
    await expect(g(page, 'employers').getByLabel('Company')).toHaveValue('Northwind Bank');
  });

  test('HTTP 500 and network failure are reported, never shown as success', async ({ page }) => {
    await liveMock(page, { status: 500, body: {} });
    await fillEmployer(page);
    await send(page);
    await expect(page.locator('[data-form-error]')).toContainText('not sent');
    await expect(page.locator('[data-form-error]').getByRole('link', { name: 'info@swypro.com' })).toBeVisible();
    await page.unroute(API);
    await liveMock(page, { abort: true });
    await send(page);
    await expect(page.locator('[data-form-error]')).toContainText('could not reach');
    await expect(page.getByRole('button', { name: /Send enquiry/ })).toBeEnabled();
  });

  test('button is disabled while sending, so a double click sends once', async ({ page }) => {
    const calls = await liveMock(page, { delay: 800 });
    await fillEmployer(page);
    const btn = page.getByRole('button', { name: /Send enquiry|Sending/ });
    await btn.click();
    await expect(btn).toBeDisabled();
    await btn.click({ force: true }).catch(() => {});
    await expect(page.locator('[data-form-done]')).toBeVisible();
    expect(calls.length).toBe(1);
  });

  test('spam bots that fill the hidden field are ignored', async ({ page }) => {
    const calls = await liveMock(page);
    await fillEmployer(page);
    await page.locator('#f-honey').fill('bot', { force: true });
    await send(page);
    await page.waitForTimeout(500);
    expect(calls.length).toBe(0);
  });

  test('works by keyboard alone', async ({ page }) => {
    const calls = await liveMock(page);
    await fillEmployer(page);
    await page.getByRole('button', { name: /Send enquiry/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-form-done]')).toBeFocused();
    expect(calls.length).toBe(1);
  });

  test('"Send another" returns an empty form', async ({ page }) => {
    await fillEmployer(page);
    await send(page);
    await page.getByRole('button', { name: /Send another enquiry/ }).click();
    await expect(g(page, 'employers').getByLabel('Full name')).toHaveValue('');
    await expect(g(page, 'employers').getByLabel('Full name')).toBeFocused();
  });
});

test('old URLs from search results redirect to the new pages', async ({ page }) => {
  for (const [from, to] of [['/aboutus.html', '/about/'], ['/services.html', '/solutions/'], ['/contactus.html', '/contact/']]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
  }
});
