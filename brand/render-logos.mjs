// Renders brand/logos.html into PNGs: node brand/render-logos.mjs
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

mkdirSync('brand/logo-options', { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1000, height: 1000 } });
await p.goto(pathToFileURL(resolve('brand/logos.html')).href);
await p.evaluate(() => document.fonts.ready);
for (const id of ['sq-a', 'sq-b', 'sq-c', 'hz-a', 'hz-a-dark', 'hz-b', 'hz-c']) {
  await p.locator('#' + id).screenshot({ path: `brand/logo-options/${id}.png` });
}
await b.close();
