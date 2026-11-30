import { test, expect, type Page, type Request } from '@playwright/test';

const FORM_URL = 'https://forms.swypro.test/api/submit';
const useLive = (page: Page) =>
  page.evaluate((u) => {
    document.querySelector<HTMLElement>('[data-assistant]')!.dataset.endpoint = u;
  }, FORM_URL);

async function openAssistant(page: Page) {
  await page.getByRole('button', { name: /Ask Swypro/ }).click();
  const panel = page.getByRole('dialog', { name: 'Swypro Assistant' });
  await expect(panel).toBeVisible();
  await expect(panel.locator('.m--bot').first()).toContainText('Swypro Assistant');
  return panel;
}
async function ask(page: Page, text: string) {
  const panel = page.getByRole('dialog', { name: 'Swypro Assistant' });
  const before = await panel.locator('.m--bot').count();
  await panel.getByLabel('Type your question').fill(text);
  await panel.getByRole('button', { name: 'Send' }).click();
  await expect(panel.locator('.m--bot')).toHaveCount(before + 1);
  return panel.locator('.m--bot').last();
}

test.describe('Swypro Assistant', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('opens, focuses the input, and Escape closes it returning focus', async ({ page }) => {
    const panel = await openAssistant(page);
    await expect(panel.getByLabel('Type your question')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(page.getByRole('button', { name: /Ask Swypro/ })).toBeFocused();
  });

  test('is available on inner pages too', async ({ page }) => {
    for (const p of ['/contact/', '/expertise/data-engineering/', '/legal/privacy/']) {
      await page.goto(p);
      await expect(page.getByRole('button', { name: /Ask Swypro/ })).toBeVisible();
    }
  });

  const qa: [string, RegExp, string?][] = [
    ['Do you have Java developers?', /Software Engineering/i, '/expertise/software-engineering/'],
    ['I need a Salesforce admin', /Enterprise Applications/i, '/expertise/enterprise-applications/'],
    ['can you find a SOC analyst', /Cybersecurity/i],
    ['I am looking for a job', /résumé/i, '/contact/?for=professionals#form'],
    ['I am a data engineer looking for a new job', /data engineering professionals/i, '/contact/?for=professionals#form'],
    ['What are your fees?', /never pay/i],
    ['Do candidates pay for a job?', /never charges candidates/i],
    ['We run a VMS program', /supplier/i, '/partnerships/supplier-capability/'],
    ['Where are you located?', /Toronto/],
    ['How do you screen candidates?', /five stages/i, '/approach/'],
    ['Do you work with banks?', /Banking/i],
    ['What services do you offer?', /Contract IT staffing/i],
    ['How can I delete my personal information?', /delete/i, '/legal/privacy/'],
    ['asdfgh qwerty', /not sure I understood/i],
  ];
  for (const [q, re, href] of qa) {
    test(`answers: "${q}"`, async ({ page }) => {
      await openAssistant(page);
      const reply = await ask(page, q);
      await expect(reply).toContainText(re);
      if (href) await expect(page.locator(`.asst__log a[href="${href}"]`).last()).toBeVisible();
    });
  }

  test('quick-reply chips work', async ({ page }) => {
    const panel = await openAssistant(page);
    await panel.locator('.asst__chips').getByRole('button', { name: 'Find a job' }).click();
    await expect(panel.locator('.m--bot').last()).toContainText(/résumé/i);
  });

  test('user text is shown as text, never run as HTML', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', (d) => { dialogFired = true; d.dismiss(); });
    const panel = await openAssistant(page);
    await ask(page, '<img src=x onerror=alert(1)>');
    await expect(panel.locator('.m--me').last()).toHaveText('<img src=x onerror=alert(1)>');
    expect(await panel.locator('.asst__log img').count()).toBe(0);
    expect(dialogFired).toBe(false);
  });

  test('takes a message: validates name and email, then delivers it', async ({ page }) => {
    const calls: Request[] = [];
    await page.route(FORM_URL, (route) => { calls.push(route.request()); route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' }); });
    await useLive(page);
    const panel = await openAssistant(page);
    await panel.locator('.asst__chips').getByRole('button', { name: 'Talk to a person' }).click();
    await expect(panel.locator('.m--bot').last()).toContainText('What is your name?');
    await expect(await ask(page, 'A')).toContainText('at least 2 characters');
    await expect(await ask(page, 'Priya Nair')).toContainText('What email address');
    await expect(await ask(page, 'priya@nowhere')).toContainText('valid email');
    await expect(await ask(page, 'priya@example.com')).toContainText('how can we help');
    await panel.getByLabel('Type your question').fill('Please call me about a QA lead role.');
    await panel.getByRole('button', { name: 'Send' }).click();
    await expect(panel.locator('.m--ok')).toContainText('Your message has reached the Swypro team');
    await expect(panel.locator('.m--ok')).toContainText('priya@example.com');
    expect(calls.length).toBe(1);
    const body = calls[0].postDataBuffer()!.toString('utf8');
    for (const s of ['Priya Nair', 'priya@example.com', 'QA lead role', 'Website assistant', 'conversation']) expect(body).toContain(s);
  });

  test('reports a failed delivery honestly and offers the contact form', async ({ page }) => {
    await page.route(FORM_URL, (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
    await useLive(page);
    const panel = await openAssistant(page);
    await panel.locator('.asst__chips').getByRole('button', { name: 'Talk to a person' }).click();
    await expect(panel.locator('.m--bot').last()).toContainText('What is your name?');
    await ask(page, 'Priya Nair');
    await ask(page, 'priya@example.com');
    await panel.getByLabel('Type your question').fill('Need a cloud architect.');
    await panel.getByRole('button', { name: 'Send' }).click();
    await expect(panel.locator('.m--err')).toContainText('not sent');
    await expect(panel.locator('.asst__log a[href="/contact/#form"]').last()).toBeVisible();
    await expect(panel.locator('.m--ok')).toHaveCount(0);
  });

  test('in test mode the assistant says plainly that nothing was sent', async ({ page }) => {
    let posts = 0;
    page.on('request', (r) => { if (r.method() === 'POST') posts++; });
    const panel = await openAssistant(page);
    await panel.locator('.asst__chips').getByRole('button', { name: 'Talk to a person' }).click();
    await expect(panel.locator('.m--bot').last()).toContainText('What is your name?');
    await ask(page, 'Priya Nair');
    await ask(page, 'priya@example.com');
    await panel.getByLabel('Type your question').fill('Need a cloud architect.');
    await panel.getByRole('button', { name: 'Send' }).click();
    await expect(panel.locator('.m--test')).toContainText('nothing was sent');
    expect(posts).toBe(0);
  });

  test('message flow can be cancelled', async ({ page }) => {
    const panel = await openAssistant(page);
    await panel.locator('.asst__chips').getByRole('button', { name: 'Talk to a person' }).click();
    await expect(panel.locator('.asst__chips').getByRole('button', { name: 'Cancel' })).toBeVisible();
    await panel.locator('.asst__chips').getByRole('button', { name: 'Cancel' }).click();
    await expect(panel.locator('.m--bot').last()).toContainText('No problem');
  });

  test('fits a phone screen without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    const panel = await openAssistant(page);
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});
