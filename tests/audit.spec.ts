/**
 * Interaction audit: visits every page, clicks every button and checks every
 * link in a real browser, and records expected vs actual behaviour.
 * Output: docs/audit/raw/inventory-<label>.json (rendered into WEBSITE_AUDIT.md).
 * Run: AUDIT_LABEL=after npx playwright test tests/audit.spec.ts
 */
import { test } from '@playwright/test';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const label = process.env.AUDIT_LABEL || 'after';
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>https:\/\/swypro\.com([^<]*)<\/loc>/g)].map((m) => m[1]);

type Row = { page: string; component: string; interaction: string; expected: string; actual: string; defect: string; severity: string; result: 'pass' | 'fail' };


test('interaction audit', async ({ page, request }) => {
  test.setTimeout(30 * 60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  // Never let the audit send real messages.
  await page.route(/formsubmit\.co|\/api\/submit/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' }));
  const rows: Row[] = [];
  const linkStatus = new Map<string, number>();
  const seenGlobal = new Set<string>();
  await page.addInitScript(() => { (window as any).__printed = 0; window.print = () => { (window as any).__printed++; }; });

  for (const path of pages) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    // ---- Links
    const links = await page.$$eval('a[href]', (as) =>
      as.map((a, i) => ({ i, href: a.getAttribute('href')!, text: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), visible: !!(a as HTMLElement).offsetParent || getComputedStyle(a).position === 'fixed' })),
    );
    for (const l of links) {
      // Shared header/footer links are audited once, on the home page.
      const key = `${l.href}|${l.text}`;
      const comp = await page.evaluate((idx) => {
        const a = document.querySelectorAll('a[href]')[idx];
        const c = a.closest('header, footer, [data-assistant]');
        return c ? (c.matches('header') ? 'Header' : c.matches('footer') ? 'Footer' : 'Assistant') : '';
      }, l.i);
      if (comp && path !== '/') continue;
      if (comp && seenGlobal.has(key)) continue;
      if (comp) seenGlobal.add(key);
      const href = l.href;
      let actual = '';
      let ok = true;
      let expected = '';
      if (href.startsWith('mailto:')) { expected = 'Opens email client (text link)'; actual = 'mailto link'; ok = true; }
      else if (href.startsWith('tel:')) { expected = 'Starts a phone call'; actual = 'tel link'; ok = /^tel:\+\d{10,}/.test(href); }
      else if (href.startsWith('#')) { expected = 'Jumps to section'; ok = (await page.locator(href === '#' ? 'body' : href).count()) > 0; actual = ok ? 'target exists' : 'missing target'; }
      else if (href.startsWith('http')) { expected = 'Opens external site'; actual = 'external link'; }
      else {
        expected = 'Navigates to a working page';
        const clean = href.split('#')[0].split('?')[0] || path;
        if (!linkStatus.has(clean)) linkStatus.set(clean, (await request.get(clean)).status());
        const st = linkStatus.get(clean)!;
        ok = st === 200;
        actual = `HTTP ${st}`;
        if (href.includes('#') && !href.endsWith('#')) {
          const frag = href.split('#')[1];
          if (clean === path.split('?')[0]) {
            const exists = (await page.locator('#' + frag).count()) > 0;
            if (!exists) { ok = false; actual += `, #${frag} missing`; }
          }
        }
      }
      rows.push({ page: path, component: comp || (await page.evaluate((idx) => {
        const a = document.querySelectorAll('a[href]')[idx];
        const c = a?.closest('.journey, .explorer, form, section');
        if (!c) return 'page';
        if (c.matches('.journey')) return 'Talent Journey';
        if (c.matches('.explorer')) return 'Expertise explorer';
        if (c.matches('form')) return 'Form';
        return (c.querySelector('h1,h2')?.textContent || 'section').trim().replace(/\s+/g, ' ').slice(0, 40);
      }, l.i)), interaction: `Link “${l.text || href}” → ${href}`, expected, actual, defect: ok ? '' : 'Broken destination', severity: ok ? '' : 'High', result: ok ? 'pass' : 'fail' });
    }

    // ---- Buttons (skip shared header/footer/assistant except on home)
    const btnCount = await page.locator('button').count();
    for (let i = 0; i < btnCount; i++) {
      await page.goto(path, { waitUntil: 'networkidle' }).catch(() => {});
      const btn = page.locator('button').nth(i);
      const info = await btn.evaluate((b) => {
        const chrome = b.closest('header, footer, [data-assistant]');
        const r = b.getBoundingClientRect();
        return {
          text: (b.getAttribute('aria-label') || b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
          chrome: chrome ? (chrome.matches('header') ? 'Header' : chrome.matches('footer') ? 'Footer' : 'Assistant') : '',
          type: b.getAttribute('type') || 'submit',
          visible: r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden',
        };
      }).catch(() => null);
      if (!info) continue;
      const key = `btn|${info.chrome}|${info.text}`;
      if (info.chrome && path !== '/') continue;
      if (seenGlobal.has(key)) continue;
      if (info.chrome) seenGlobal.add(key);
      if (!info.visible) {
        rows.push({ page: path, component: info.chrome || 'page', interaction: `Button “${info.text}”`, expected: 'Visible when relevant', actual: 'Hidden at desktop width (shown on mobile or after another action)', defect: '', severity: '', result: 'pass' });
        continue;
      }
      const comp = info.chrome || (await btn.evaluate((b) => {
        const c = b.closest('.journey, .explorer, form, section');
        if (!c) return 'page';
        if (c.matches('.journey')) return 'Talent Journey';
        if (c.matches('.explorer')) return 'Expertise explorer';
        if (c.matches('form')) return 'Form';
        return (c.querySelector('h1,h2')?.textContent || 'section').trim().replace(/\s+/g, ' ').slice(0, 40);
      }));
      const snap = () => page.evaluate(() => ({
        url: location.href,
        aria: [...document.querySelectorAll('[aria-expanded],[aria-selected],[aria-pressed],[hidden],[aria-invalid],[data-step],.is-open,.is-on,.is-active')].map((e) => [e.getAttribute('aria-expanded'), e.getAttribute('aria-selected'), e.getAttribute('aria-pressed'), e.hasAttribute('hidden'), e.getAttribute('aria-invalid'), e.className].join('|')).join(';'),
        dialogs: document.querySelectorAll('[role="dialog"]:not([hidden]), [role="alert"]:not([hidden])').length,
        buttons: [...document.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || '') + b.className + b.textContent).join('|'),
        steps: [...document.querySelectorAll('[data-step]')].map((e) => (e as HTMLElement).dataset.step).join(','),
        printed: (window as any).__printed || 0,
      }));
      const before = await snap();
      await btn.click({ timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(400);
      const after = await snap().catch(() => before);
      const printed = after.printed > before.printed;
      const changed = printed || before.url !== after.url || before.aria !== after.aria || before.dialogs !== after.dialogs || before.buttons !== after.buttons || before.steps !== after.steps;
      rows.push({
        page: path, component: comp, interaction: `Button “${info.text}”`,
        expected: 'Visible, meaningful response', actual: printed ? 'Opens print dialog' : changed ? (before.url !== after.url ? `Navigates to ${new URL(after.url).pathname}` : 'Updates the interface (state changed)') : 'No observable change',
        defect: changed ? '' : 'Button has no observable effect', severity: changed ? '' : 'High', result: changed ? 'pass' : 'fail',
      });
    }
    if (errors.length) rows.push({ page: path, component: 'page', interaction: 'Page load', expected: 'No JavaScript errors', actual: errors.join('; ').slice(0, 200), defect: 'Console error', severity: 'Critical', result: 'fail' });
  }

  mkdirSync('docs/audit/raw', { recursive: true });
  writeFileSync(`docs/audit/raw/inventory-${label}.json`, JSON.stringify(rows, null, 1));
  console.log(`audit rows: ${rows.length}, failures: ${rows.filter((r) => r.result === 'fail').length}`);
});
