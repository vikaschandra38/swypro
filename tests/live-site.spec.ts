/** What real visitors get while the online form is off (the dist/ build). */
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

test('contact page offers working routes and no dead form', async ({ page, context }) => {
  const webkit = context.browser()?.browserType().name() === 'webkit';
  if (!webkit) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/contact/?for=professionals#form');
  await expect(page.locator('#contact-form')).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'An IT professional' })).toBeChecked();
  await expect(page.locator('[data-audience="professionals"]')).toContainText('Your résumé');
  await expect(page.locator('[data-audience="employers"]')).toBeHidden();
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  if (!webkit) expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('info@swypro.com');
  const gmail = new URL((await page.locator('[data-audience="professionals"]').getByRole('link', { name: /Gmail/ }).getAttribute('href'))!);
  expect(gmail.searchParams.get('to')).toBe('info@swypro.com');
  expect(gmail.searchParams.get('body')).toContain('Your résumé');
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

test('applying from a job carries the title into the email', async ({ page }) => {
  await page.goto('/contact/?for=professionals&job=Senior%20Java%20Developer#form');
  await expect(page.locator('[data-job-note]')).toContainText('Applying for: Senior Java Developer');
  const gmail = new URL((await page.locator('[data-audience="professionals"]').getByRole('link', { name: /Gmail/ }).getAttribute('href'))!);
  expect(gmail.searchParams.get('su')).toBe('Application: Senior Java Developer');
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
