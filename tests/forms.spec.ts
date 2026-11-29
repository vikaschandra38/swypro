import { test, expect, type Page, type Request } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const FORM_URL = /formsubmit\.co\/ajax\//;
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/swypro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

mkdirSync('test-results/fixtures', { recursive: true });
const pdf = 'test-results/fixtures/resume.pdf';
const txt = 'test-results/fixtures/notes.txt';
const big = 'test-results/fixtures/big.pdf';
writeFileSync(pdf, '%PDF-1.4 test résumé');
writeFileSync(txt, 'plain text');
writeFileSync(big, Buffer.alloc(5 * 1024 * 1024 + 10, 1));

/** Mock FormSubmit and record what the site sent. */
async function mockForm(page: Page, reply: { status?: number; body?: object; abort?: boolean; delay?: number } = {}) {
  const calls: Request[] = [];
  await page.route(FORM_URL, async (route) => {
    calls.push(route.request());
    if (reply.delay) await new Promise((r) => setTimeout(r, reply.delay));
    if (reply.abort) return route.abort('failed');
    await route.fulfill({ status: reply.status ?? 200, contentType: 'application/json', body: JSON.stringify(reply.body ?? { success: 'true', message: 'The form was submitted successfully.' }) });
  });
  return calls;
}

async function fillValid(page: Page, opts: { who?: string } = {}) {
  if (opts.who) await page.locator(`input[name="enquiry_type"][value="${opts.who}"]`).check({ force: true });
  await page.getByLabel('Full name').fill('Jordan Lee');
  await page.getByLabel('Email').fill('jordan.lee@example.com');
  await page.locator('#c-msg').fill('We need a senior data engineer for a 12-month contract in Toronto.');
  await page.locator('#c-consent').check();
}

test.describe('No dead or unfinished elements on the live site', () => {
  test('no button-style link uses mailto (they do nothing without a desktop mail app)', async ({ page }) => {
    const offenders: string[] = [];
    for (const p of pages) {
      await page.goto(p);
      const bad = await page.$$eval('a.btn[href^="mailto:"], a.link-arrow[href^="mailto:"], .mobile-nav a[href^="mailto:"]', (as) => as.map((a) => a.textContent?.trim()));
      bad.forEach((b) => offenders.push(`${p}: ${b}`));
    }
    expect(offenders).toEqual([]);
  });

  test('no founder-review notes, drafts or placeholders are visible', async ({ page }) => {
    const found: string[] = [];
    for (const p of pages) {
      await page.goto(p);
      const text = await page.locator('main').innerText();
      for (const bad of ['For founder review', 'content needed', 'to be decided', 'to be confirmed', 'Draft version', 'This document is a draft']) {
        if (text.toLowerCase().includes(bad.toLowerCase())) found.push(`${p}: "${bad}"`);
      }
      if (await page.locator('[data-review-note], .placeholder').count()) found.push(`${p}: review/placeholder element`);
    }
    expect(found).toEqual([]);
  });
});

test.describe('Call-to-action buttons reach the contact form', () => {
  const cases = [
    { from: '/partnerships/partner/', name: /Start a partnership conversation/, who: 'partners', topic: 'Partnership' },
    { from: '/partnerships/msp-vms/', name: /Contact our supplier team/, who: 'partners', topic: 'MSP & VMS Partnerships' },
    { from: '/careers/', name: /Send your résumé/, who: 'professionals' },
    { from: '/', name: /Send your résumé/, who: 'professionals' },
    { from: '/', name: /I’m hiring/, who: 'employers' },
    { from: '/expertise/cybersecurity/', name: /Hire cybersecurity talent/, who: 'employers', topic: 'Cybersecurity' },
    { from: '/partnerships/supplier-capability/', name: /Request supplier documents/, who: 'partners' },
  ];
  for (const c of cases) {
    test(`${c.from} → "${c.name.source}"`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(c.from);
      await page.locator('main').getByRole('link', { name: c.name }).first().click();
      await expect(page).toHaveURL(/\/contact\/\?for=/);
      await expect(page.locator(`input[name="enquiry_type"][value="${c.who}"]`)).toBeChecked();
      if (c.topic) await expect(page.locator('#c-topic')).toHaveValue(c.topic);
      await expect(page.locator('#contact-form')).toBeInViewport();
    });
  }

  test('supplier capability statement link opens the statement page', async ({ page }) => {
    await page.goto('/partnerships/msp-vms/');
    await page.getByRole('link', { name: /Supplier capability statement/ }).first().click();
    await expect(page).toHaveURL(/\/partnerships\/supplier-capability\/$/);
    await expect(page.getByRole('button', { name: /Print or save as PDF/ })).toBeVisible();
  });
});

test.describe('Contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact/');
  });

  test('empty submit shows every required error, focuses the first and sends nothing', async ({ page }) => {
    const calls = await mockForm(page);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('#c-name-err')).toHaveText('Please enter your name.');
    await expect(page.locator('#c-email-err')).toHaveText('Please enter your email address.');
    await expect(page.locator('#c-msg-err')).toBeVisible();
    await expect(page.locator('#c-consent-err')).toBeVisible();
    await expect(page.locator('#c-name')).toBeFocused();
    await expect(page.locator('#c-name')).toHaveAttribute('aria-invalid', 'true');
    expect(calls.length).toBe(0);
  });

  test('rejects invalid email, phone and too-short message; errors clear when fixed', async ({ page }) => {
    const calls = await mockForm(page);
    await fillValid(page);
    await page.getByLabel('Email').fill('jordan@nowhere');
    await page.getByLabel('Phone').fill('abc');
    await page.locator('#c-msg').fill('hi');
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('#c-email-err')).toContainText('valid email');
    await expect(page.locator('#c-phone-err')).toContainText('valid phone');
    await expect(page.locator('#c-msg-err')).toContainText('more detail');
    await page.getByLabel('Email').fill('jordan@example.com');
    await expect(page.locator('#c-email-err')).toBeHidden();
    expect(calls.length).toBe(0);
  });

  test('employer enquiry is delivered with the right fields and shows confirmation', async ({ page }) => {
    const calls = await mockForm(page);
    await fillValid(page);
    await page.getByLabel('Organization').fill('Northwind Bank');
    await page.locator('#c-topic').selectOption('Data Engineering');
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('[data-form-done]')).toBeVisible();
    await expect(page.locator('[data-form-done]')).toContainText('Thank you, Jordan');
    await expect(page.locator('[data-form-done]')).toContainText('jordan.lee@example.com');
    await expect(page.locator('#contact-form')).toBeHidden();
    expect(calls.length).toBe(1);
    const body = calls[0].postDataBuffer()!.toString('latin1');
    for (const s of ['Jordan Lee', 'jordan.lee@example.com', 'Northwind Bank', 'Data Engineering', 'Hiring enquiry', '_template', 'table']) expect(body).toContain(s);
    expect(calls[0].headers()['accept']).toContain('application/json');
    // "Send another" brings the form back, empty
    await page.getByRole('button', { name: /Send another message/ }).click();
    await expect(page.locator('#c-name')).toHaveValue('');
  });

  test('IT professional can attach a PDF résumé', async ({ page }) => {
    const calls = await mockForm(page);
    await fillValid(page, { who: 'professionals' });
    await expect(page.locator('#c-resume')).toBeVisible();
    await expect(page.locator('#c-org')).toBeHidden();
    await page.locator('#c-resume').setInputFiles(pdf);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('[data-form-done]')).toBeVisible();
    const body = calls[0].postDataBuffer()!.toString('latin1');
    expect(body).toContain('filename="resume.pdf"');
    expect(body).toContain('IT professional enquiry');
  });

  test('rejects a résumé of the wrong type or over 5 MB', async ({ page }) => {
    const calls = await mockForm(page);
    await fillValid(page, { who: 'professionals' });
    await page.locator('#c-resume').setInputFiles(txt);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('#c-resume-err')).toContainText('PDF or Word');
    await page.locator('#c-resume').setInputFiles(big);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('#c-resume-err')).toContainText('larger than 5 MB');
    expect(calls.length).toBe(0);
  });

  test('server rejection shows an honest error, keeps the data and re-enables the button', async ({ page }) => {
    await mockForm(page, { status: 200, body: { success: 'false', message: 'Form should be activated first.' } });
    await fillValid(page);
    await page.getByRole('button', { name: /Send message/ }).click();
    const alert = page.locator('[data-form-error]');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Your message was not sent');
    await expect(alert.getByRole('link', { name: 'info@swypro.com' })).toBeVisible();
    await expect(page.locator('[data-form-done]')).toBeHidden();
    await expect(page.getByLabel('Full name')).toHaveValue('Jordan Lee');
    await expect(page.getByRole('button', { name: /Send message/ })).toBeEnabled();
  });

  test('HTTP 500 and network failure are both reported, never shown as success', async ({ page }) => {
    await mockForm(page, { status: 500, body: {} });
    await fillValid(page);
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('[data-form-error]')).toContainText('not sent');
    await page.unroute(FORM_URL);
    await mockForm(page, { abort: true });
    await page.getByRole('button', { name: /Send message/ }).click();
    await expect(page.locator('[data-form-error]')).toContainText('could not reach');
    await expect(page.locator('[data-form-done]')).toBeHidden();
  });

  test('button is disabled while sending, so a double click sends once', async ({ page }) => {
    const calls = await mockForm(page, { delay: 800 });
    await fillValid(page);
    const btn = page.getByRole('button', { name: /Send message|Sending/ });
    await btn.click();
    await expect(btn).toBeDisabled();
    await expect(btn).toContainText('Sending');
    await btn.click({ force: true }).catch(() => {});
    await expect(page.locator('[data-form-done]')).toBeVisible();
    expect(calls.length).toBe(1);
  });

  test('spam bots that fill the hidden field are silently ignored', async ({ page }) => {
    const calls = await mockForm(page);
    await fillValid(page);
    await page.locator('#c-honey').fill('bot', { force: true });
    await page.getByRole('button', { name: /Send message/ }).click();
    await page.waitForTimeout(500);
    expect(calls.length).toBe(0);
  });

  test('works by keyboard alone', async ({ page }) => {
    const calls = await mockForm(page);
    await page.locator('#c-name').focus();
    await page.keyboard.type('Sam Ortiz');
    await page.keyboard.press('Tab');
    await page.keyboard.type('sam@example.com');
    await page.locator('#c-msg').focus();
    await page.keyboard.type('Looking for a cloud architect, permanent role.');
    await page.locator('#c-consent').focus();
    await page.keyboard.press('Space');
    await page.getByRole('button', { name: /Send message/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-form-done]')).toBeVisible();
    await expect(page.locator('[data-form-done]')).toBeFocused();
    expect(calls.length).toBe(1);
  });

  test('without JavaScript the form still posts to the form service', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/contact/');
    await expect(p.locator('#contact-form')).toHaveAttribute('action', /formsubmit\.co\/[0-9a-f]+$/);
    await expect(p.locator('#contact-form')).toHaveAttribute('method', 'post');
    await expect(p.locator('input[name="_next"]')).toHaveValue('https://swypro.com/contact/thanks/');
    await ctx.close();
  });
});
