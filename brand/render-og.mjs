// Renders the social sharing image: node brand/render-og.mjs -> public/og-image.png (1200x630)
import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1300, height: 700 } });
await p.goto(pathToFileURL(resolve('brand/og.html')).href);
await p.evaluate(() => document.fonts.ready);
await p.locator('#og').screenshot({ path: 'public/og-image.png' });
await b.close();
