import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

// All pages come from the built sitemap, plus the 404 page.
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/swypro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
const viewports = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 900 },
];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test('sitemap lists every page', () => {
  expect(pages.length).toBeGreaterThanOrEqual(30);
});

for (const path of pages) {
  test.describe(`page ${path}`, () => {
    for (const vp of viewports) {
      test(`${vp.name}: loads, no errors, no horizontal overflow`, async ({ page }) => {
        const errors = trackErrors(page);
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const res = await page.goto(path, { waitUntil: 'networkidle' });
        expect(res?.status()).toBe(200);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, 'horizontal overflow in px').toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });
    }
    test('semantics: one h1, title, description, landmarks', async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      await expect(page.locator('header nav[aria-label="Primary"]')).toHaveCount(1);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(desc && desc.length).toBeGreaterThan(40);
      // Every image/svg that is not decorative must have alt text
      const missingAlt = await page.locator('img:not([alt])').count();
      expect(missingAlt).toBe(0);
    });
  });
}

test('titles and descriptions are unique', async ({ page }) => {
  const titles = new Map<string, string>();
  const descs = new Map<string, string>();
  for (const path of pages) {
    await page.goto(path);
    const t = await page.title();
    const d = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    expect(titles.has(t), `duplicate title "${t}" on ${path} and ${titles.get(t)}`).toBe(false);
    expect(descs.has(d), `duplicate description on ${path} and ${descs.get(d)}`).toBe(false);
    titles.set(t, path);
    descs.set(d, path);
  }
});

test('no broken internal links', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')!));
    for (const h of hrefs) if (h.startsWith('/')) seen.add(h.split('#')[0].split('?')[0]);
  }
  const broken: string[] = [];
  for (const h of seen) {
    const r = await request.get(h);
    if (r.status() !== 200) broken.push(`${h} -> ${r.status()}`);
  }
  expect(broken).toEqual([]);
});

test('404 page is served for unknown URLs', async ({ page }) => {
  const res = await page.goto('/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('moved on');
});
