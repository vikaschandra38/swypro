// Renders brand/linkedin.html into PNGs: node brand/render.mjs
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1300, height: 1200 } });
await p.goto(pathToFileURL(resolve('brand/linkedin.html')).href);
await p.evaluate(() => document.fonts.ready);
for (const [id, name] of [
  ['logo-mark', 'swypro-linkedin-logo.png'],
  ['logo-word', 'swypro-linkedin-logo-wordmark.png'],
  ['banner', 'swypro-linkedin-banner.png'],
]) {
  await p.locator('#' + id).screenshot({ path: 'brand/' + name });
}
await b.close();
