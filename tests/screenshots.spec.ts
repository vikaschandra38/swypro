import { test } from '@playwright/test';

const shots = [
  '/',
  '/expertise/data-engineering/',
  '/solutions/contract-it-staffing/',
  '/industries/banking-financial-services/',
  '/partnerships/supplier-capability/',
  '/contact/',
  '/approach/',
  '/careers/',
  '/partnerships/msp-vms/',
  '/legal/privacy/',
];
const vps = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 900 },
];

test.describe('screenshots', () => {
  test.use({ reducedMotion: 'reduce' }); // capture settled, final states
  for (const p of shots) {
    for (const vp of vps) {
      test(`${vp.name} ${p}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(p, { waitUntil: 'networkidle' });
        const slug = p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '_');
        await page.screenshot({ path: `tests/screenshots/${slug}-${vp.name}.png`, fullPage: true });
      });
    }
  }
  test('contact form per audience and assistant (desktop + mobile)', async ({ page }) => {
    for (const vp of [vps[0], vps[2]]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const who of ['employers', 'professionals', 'partners']) {
        await page.goto('/contact/?for=' + who, { waitUntil: 'networkidle' });
        await page.locator('#form').screenshot({ path: `tests/screenshots/contact-${who}-${vp.name}.png` });
      }
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: /Ask Swypro/ }).click();
      await page.getByLabel('Type your question').fill('Do you have Java developers?');
      await page.getByRole('button', { name: 'Send' }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `tests/screenshots/assistant-${vp.name}.png` });
    }
  });
});
