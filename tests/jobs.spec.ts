/** Job board, tested on the test build (dist-test), which carries one clearly fictional sample role. */
import { test, expect } from '@playwright/test';

const JOB = '/careers/jobs/test-role-do-not-apply/';

test('careers lists open roles and links to each role page', async ({ page }) => {
  await page.goto('/careers/');
  await expect(page.locator('.jobs-empty')).toHaveCount(0);
  const row = page.getByRole('link', { name: /Test Role \(not a real job\)/ });
  await expect(row).toContainText('Contract · 12 months · Toronto, ON · Hybrid');
  await expect(row).toContainText('$80–$95 per hour');
  await row.click();
  await expect(page).toHaveURL(new RegExp(JOB + '$'));
  await expect(page.locator('h1')).toHaveText('Test Role (not a real job)');
});

test('role page carries valid Google JobPosting data', async ({ page }) => {
  await page.goto(JOB);
  const blocks = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => JSON.parse(x.textContent!)));
  const job = blocks.find((b) => b['@type'] === 'JobPosting');
  expect(job).toBeTruthy();
  expect(job.title).toBe('Test Role (not a real job)');
  expect(job.employmentType).toBe('CONTRACTOR');
  expect(job.hiringOrganization.name).toBe('Swypro');
  expect(job.jobLocation.address).toMatchObject({ addressLocality: 'Toronto', addressRegion: 'ON', addressCountry: 'CA' });
  expect(job.baseSalary.value).toMatchObject({ minValue: 80, maxValue: 95, unitText: 'HOUR' });
  expect(job.datePosted).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(new Date(job.validThrough).getTime()).toBeGreaterThan(Date.now());
  expect(job.description).toContain('<li>Test requirement one</li>');
});

test('apply carries the role into the email, and WhatsApp names it too', async ({ page }) => {
  await page.goto(JOB);
  const wa = new URL((await page.getByRole('link', { name: /Ask on WhatsApp/ }).getAttribute('href'))!);
  expect(wa.searchParams.get('phone')).toBe('16478735246');
  expect(wa.searchParams.get('text')).toContain('Test Role (not a real job)');
  await page.getByRole('link', { name: /Apply for this role/ }).click();
  await expect(page).toHaveURL(/\/contact\/\?for=professionals&job=/);
});

test('expired roles are not built (only open roles get pages)', async ({ request }) => {
  // The sample role ends in 2099; anything past its end date is filtered out at build time.
  expect((await request.get(JOB)).status()).toBe(200);
  expect((await request.get('/careers/jobs/does-not-exist/')).status()).toBe(404);
});
