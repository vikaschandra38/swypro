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

  test('autoplay advances stages', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop layout test; iPhone autoplay was checked separately at phone size');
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

test.describe('Talent Journey hands-on controls', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.locator('.journey__window').scrollIntoViewIfNeeded();
  });

  test('Reset returns to stage 1 at its first step; Confirm intake completes it', async ({ page }) => {
    const j = page.locator('#talent-journey');
    await j.getByRole('button', { name: 'Reset' }).click();
    await expect(j.getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#jp-0')).toHaveAttribute('data-step', '1');
    await expect(j.getByRole('button', { name: /Play the demonstration/ })).toBeVisible();
    await page.locator('#jp-0').getByRole('button', { name: 'Confirm intake' }).click();
    await expect(page.locator('#jp-0')).toHaveAttribute('data-step', '3');
    await expect(page.locator('#jp-0 .jp-status')).toBeVisible();
  });

  test('filters apply criteria and fictional candidates can be selected', async ({ page }) => {
    const j = page.locator('#talent-journey');
    await j.getByRole('button', { name: 'Reset' }).click();
    await j.getByRole('tab').nth(1).click();
    const p = page.locator('#jp-1');
    await p.getByRole('button', { name: 'Regulated financial data' }).click();
    await expect(p).toHaveAttribute('data-step', /^[4-9]$/);
    const c = p.getByRole('button', { name: 'Select fictional candidate C' });
    await c.click();
    await expect(c).toHaveAttribute('aria-pressed', 'true');
    await c.click();
    await expect(c).toHaveAttribute('aria-pressed', 'false');
  });

  test('Add to shortlist, Share shortlist and onboarding progression work by hand', async ({ page }) => {
    const j = page.locator('#talent-journey');
    await j.getByRole('button', { name: 'Reset' }).click();
    await j.getByRole('tab').nth(2).click();
    await page.locator('#jp-2').getByRole('button', { name: 'Add to shortlist' }).click();
    await expect(page.locator('#jp-2')).toHaveAttribute('data-step', /^[4-9]$/);
    await j.getByRole('tab').nth(3).click();
    await page.locator('#jp-3').getByRole('button', { name: 'Share shortlist' }).click();
    await expect(page.locator('#jp-3 .jp-status')).toBeVisible();
    await j.getByRole('button', { name: 'Reset' }).click();
    await j.getByRole('tab').nth(4).click();
    const adv = page.locator('#jp-4').getByRole('button', { name: /Advance onboarding|Onboarding complete/ });
    await expect(adv).toBeVisible();
  });

  test('onboarding advances one milestone per click until day one', async ({ page }) => {
    const j = page.locator('#talent-journey');
    await j.getByRole('button', { name: 'Reset' }).click();
    await j.getByRole('tab').nth(4).click();
    const panel = page.locator('#jp-4');
    await expect(panel).toHaveAttribute('data-step', '1');
    const adv = panel.getByRole('button', { name: 'Advance onboarding' });
    for (let i = 0; i < 4; i++) await adv.click();
    await expect(panel.locator('li.is-done')).toHaveCount(4);
    await panel.getByRole('button', { name: 'Advance onboarding' }).click();
    await expect(panel.getByRole('button', { name: 'Onboarding complete' })).toBeDisabled();
    await expect(panel.locator('li.is-done')).toHaveCount(5);
  });

  test('Replay restarts from stage 1 and plays', async ({ page }) => {
    const j = page.locator('#talent-journey');
    await j.getByRole('tab').nth(3).click();
    await j.getByRole('button', { name: 'Replay' }).click();
    await expect(j.getByRole('tab').first()).toHaveAttribute('aria-selected', 'true');
    await expect(j.getByRole('button', { name: /Pause the demonstration/ })).toBeVisible();
  });

  test('demo interactions never send network requests', async ({ page }) => {
    let posts = 0;
    page.on('request', (r) => { if (r.method() !== 'GET') posts++; });
    const j = page.locator('#talent-journey');
    await j.getByRole('button', { name: 'Reset' }).click();
    await page.locator('#jp-0').getByRole('button', { name: 'Confirm intake' }).click();
    await j.getByRole('tab').nth(3).click();
    await page.locator('#jp-3').getByRole('button', { name: 'Share shortlist' }).click();
    expect(posts).toBe(0);
  });
});

test('hovering then clicking a menu keeps it open (no flash-close)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Touch screens have no hover');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Expertise' });
  await trigger.hover();
  await page.waitForTimeout(200);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.waitForTimeout(800);
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('mobile menu fills the screen (regression: zero height in Safari)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const nav = page.locator('#mobile-nav');
  await expect(nav).toBeVisible();
  await page.waitForTimeout(800);
  const box = (await nav.boundingBox())!;
  expect(box.height).toBeGreaterThan(500);
  await expect(nav.getByRole('link', { name: 'Careers' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
});
