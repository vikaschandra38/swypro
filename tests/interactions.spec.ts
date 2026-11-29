import { test, expect } from '@playwright/test';

test.describe('Talent Journey', () => {
  test('keyboard navigation, pause and illustrative labelling', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const journey = page.locator('#talent-journey');
    await journey.scrollIntoViewIfNeeded();
    await expect(journey).toContainText('fictional');
    const tabs = journey.getByRole('tab');
    await expect(tabs).toHaveCount(5);
    await tabs.first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#jp-1')).toBeVisible();
    await expect(page.locator('#jp-0')).toBeHidden();
    await page.keyboard.press('End');
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await journey.getByRole('button', { name: /pause the demonstration/i }).click();
    await expect(journey.getByRole('button', { name: /play the demonstration/i })).toBeVisible();
    await journey.getByRole('button', { name: 'Next stage' }).click();
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  });

  test('autoplay advances stages', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.locator('.journey__window').scrollIntoViewIfNeeded();
    const tabs = page.locator('#talent-journey [role="tab"]');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true', { timeout: 12_000 });
  });
});

test('mega menu opens with click and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Solutions' });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mega-0').getByRole('link', { name: /Contract IT Staffing/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('mobile menu opens and links work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#mobile-nav')).toBeVisible();
  await page.locator('#mobile-nav summary', { hasText: 'Expertise' }).click();
  await page.locator('#mobile-nav').getByRole('link', { name: 'Data Engineering' }).click();
  await expect(page).toHaveURL(/\/expertise\/data-engineering\/$/);
});

test('expertise explorer tabs work with keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Technology disciplines' }).getByRole('tab');
  await tabs.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#ex-panel-1')).toBeVisible();
});

test('contact composer validates and never claims to send', async ({ page }) => {
  await page.goto('/contact/?for=professionals');
  await expect(page.locator('input[value="professionals"]')).toBeChecked();
  await page.getByRole('button', { name: /open in my email app/i }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('#composer')).toContainText('does not send anything from the website');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('content is fully visible and journey does not autoplay', async ({ page }) => {
    await page.goto('/');
    const hidden = await page.$$eval('[data-reveal]', (els) => els.filter((e) => getComputedStyle(e).opacity === '0').length);
    expect(hidden).toBe(0);
    await page.locator('#talent-journey').scrollIntoViewIfNeeded();
    await page.waitForTimeout(9000);
    await expect(page.locator('#talent-journey [role="tab"]').first()).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all journey stages and expertise content are readable', async ({ page }) => {
    await page.goto('/');
    for (let i = 0; i < 5; i++) await expect(page.locator(`#jp-${i}`)).toBeVisible();
    await expect(page.locator('#ex-panel-7')).toBeVisible();
    await expect(page.locator('h1')).toBeVisible();
  });
});
