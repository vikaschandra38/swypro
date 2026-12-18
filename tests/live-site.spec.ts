/** What real visitors get (the dist/ build, contact form sending through FormSubmit). */
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const pages = [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/swypro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

test('no developer wording or internal notes reach visitors', async ({ request }) => {
  const found: string[] = [];
  for (const p of pages) {
    const html = await (await request.get(p)).text();
    for (const bad of [/test mode/i, /this build/i, /founder review/i, /to be confirmed/i, /\bTODO\b/, /lorem ipsum/i, /target market/i]) if (bad.test(html)) found.push(`${p}: ${bad}`);
  }
  expect(found).toEqual([]);
});

test('employers can send the contact form; it goes to FormSubmit with a clear subject', async ({ page }) => {
  // Intercept the send so the test never emails the inbox.
  let sent: { url: string; body: string } | null = null;
  await page.route('https://formsubmit.co/**', async (route) => {
    sent = { url: route.request().url(), body: route.request().postData() ?? '' };
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true","message":"ok"}' });
  });
  await page.goto('/contact/?for=employers#form');
  await expect(page.locator('#contact-form')).toBeVisible();
  await expect(page.locator('#contact-form')).toHaveAttribute('action', /formsubmit\.co\/8205485e31d736b526edde8e2314aa53/);
  await page.locator('#f-employers-name').fill('Test Person');
  await page.locator('#f-employers-company').fill('Example Corp');
  await page.locator('#f-employers-email').fill('test@example.com');
  await page.locator('#f-employers-specialization').selectOption('Data Engineering');
  await page.locator('#f-employers-engagement').selectOption({ index: 1 });
  await page.locator('#f-employers-requirements').fill('One senior data engineer, Databricks and PySpark, 12 months.');
  await page.locator('#f-consent').check();
  await page.getByRole('button', { name: /Send enquiry/ }).click();
  await expect(page.getByText('Your enquiry has reached the Swypro team')).toBeVisible();
  expect(sent!.url).toBe('https://formsubmit.co/ajax/8205485e31d736b526edde8e2314aa53');
  expect(sent!.body).toContain('Swypro website: Hiring enquiry · Data Engineering · Example Corp');
  expect(sent!.body).toContain('Databricks and PySpark');
});

test('WhatsApp button opens a chat with the team, and the visitor build lists no fake jobs', async ({ page }) => {
  await page.goto('/');
  const wa = page.getByRole('link', { name: 'Chat with Swypro on WhatsApp (opens in a new tab)' });
  await expect(wa).toBeVisible();
  const url = new URL((await wa.getAttribute('href'))!);
  expect(url.hostname).toBe('api.whatsapp.com');
  expect(url.searchParams.get('phone')).toBe('16478735246');
  await page.goto('/careers/');
  await expect(page.getByRole('link', { name: /Account Manager, IT Staffing/ })).toContainText('Permanent · Remote · Canada');
  await expect(page.getByRole('link', { name: /Technical Recruiter/ })).toBeVisible();
  await expect(page.getByText('Test Role')).toHaveCount(0);
});

test('applying from a job names the role on the form and in the email subject', async ({ page }) => {
  let body = '';
  await page.route('https://formsubmit.co/**', async (route) => {
    body = route.request().postData() ?? '';
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' });
  });
  await page.goto('/contact/?for=professionals&job=Technical%20Recruiter#form');
  await expect(page.getByRole('radio', { name: 'An IT professional' })).toBeChecked();
  await expect(page.locator('[data-job-note]')).toHaveText('Applying for: Technical Recruiter');
  const g = page.locator('[data-group="professionals"]');
  for (const inp of await g.locator('input[required]:not([type=file]), textarea[required]').all()) await inp.fill((await inp.getAttribute('type')) === 'email' ? 'test@example.com' : 'Test value');
  for (const sel of await g.locator('select[required]').all()) await sel.selectOption({ index: 1 });
  await g.locator('input[type=file]').setInputFiles({ name: 'resume.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') });
  await page.locator('#f-consent').check();
  await page.getByRole('button', { name: /Send enquiry/ }).click();
  await expect(page.getByText('Your enquiry has reached the Swypro team')).toBeVisible();
  expect(body).toContain('Application: Technical Recruiter');
  expect(body).toContain('name="attachment"; filename="resume.pdf"');
});

test('chat button gets out of the way while reading and at the footer, and returns', async ({ page }) => {
  await page.goto('/');
  const asst = page.locator('[data-wa]');
  await expect(asst).not.toHaveClass(/is-tucked/);
  const scroll = (dy: number) => page.evaluate((d) => window.scrollBy(0, d), dy);
  await scroll(1500);
  await expect(asst).toHaveClass(/is-tucked/);
  await scroll(-500);
  await expect(asst).not.toHaveClass(/is-tucked/);
  await page.locator('footer.site-footer').scrollIntoViewIfNeeded();
  await expect(asst).toHaveClass(/is-tucked/);
  // Still reachable by keyboard
  await asst.focus();
  await expect(asst).toHaveCSS('opacity', '1');
});

test('labels are never jammed against the headline below them', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const bad: string[] = [];
  for (const p of pages) {
    await page.goto(p);
    const measure = () =>
      page.$$eval('.eyebrow + .kinetic', (hs) => hs.map((h) => Math.round(h.getBoundingClientRect().top - h.previousElementSibling!.getBoundingClientRect().bottom)));
    // Entrance animations can still be settling right after load; re-check for a few seconds before failing.
    await expect.poll(async () => (await measure()).every((g) => g >= 12), { timeout: 5000 }).toBe(true).catch(() => {});
    const gaps = await measure();
    if (gaps.some((g) => g < 12)) bad.push(`${p}: ${gaps}`);
  }
  expect(bad).toEqual([]);
});

test('homepage stays short: six sections', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(6);
});

test('a slow mail relay shows "still sending" and then succeeds instead of an error', async ({ page }) => {
  await page.route('https://formsubmit.co/**', async (route) => {
    await new Promise((r) => setTimeout(r, 9000));
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' });
  });
  await page.goto('/contact/?for=employers#form');
  await page.locator('#f-employers-name').fill('Test Person');
  await page.locator('#f-employers-company').fill('Example Corp');
  await page.locator('#f-employers-email').fill('test@example.com');
  await page.locator('#f-employers-specialization').selectOption('Data Engineering');
  await page.locator('#f-employers-engagement').selectOption({ index: 1 });
  await page.locator('#f-employers-requirements').fill('One senior data engineer for 12 months.');
  await page.locator('#f-consent').check();
  await page.getByRole('button', { name: /Send enquiry/ }).click();
  await expect(page.getByRole('button', { name: /Still sending/ })).toBeVisible({ timeout: 8000 });
  await expect(page.getByText('Your enquiry has reached the Swypro team')).toBeVisible({ timeout: 15000 });
  await expect(page.getByText('took too long')).toBeHidden();
});
