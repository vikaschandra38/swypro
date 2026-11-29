import { test } from '@playwright/test';

const shots = [
  '/',
  '/expertise/data-engineering/',
  '/solutions/contract-it-staffing/',
  '/industries/banking-financial-services/',
  '/partnerships/supplier-capability/',
  '/contact/',
  '/approach/',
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
});
