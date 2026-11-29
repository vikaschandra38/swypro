// Renders brand/site-logo.html into PNGs: node brand/render-site-logo.mjs
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

mkdirSync('brand/final', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1300, height: 1400 } });
await p.goto(pathToFileURL(resolve('brand/site-logo.html')).href);
await p.evaluate(() => document.fonts.ready);
for (const [id, name] of [
  ['logo-light', 'swypro-linkedin-logo-light.png'],
  ['logo-dark', 'swypro-linkedin-logo-dark.png'],
  ['logo-dark-simple', 'swypro-linkedin-logo-dark-simple.png'],
  ['wordmark-light', 'swypro-wordmark-light.png'],
  ['wordmark-dark', 'swypro-wordmark-dark.png'],
  ['banner', 'swypro-linkedin-banner.png'],
]) {
  await p.locator('#' + id).screenshot({ path: 'brand/final/' + name });
}
await b.close();
