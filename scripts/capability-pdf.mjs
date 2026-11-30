// Generates public/swypro-supplier-capability.pdf from the built page.
// Run after `npm run build`:  node scripts/capability-pdf.mjs
import { chromium } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';

const port = 4399;
const server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'preview', '--port', String(port), '--force'], { stdio: 'ignore', shell: process.platform === 'win32' });
try {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`http://localhost:${port}/`)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage();
  await p.goto(`http://localhost:${port}/partnerships/supplier-capability/`, { waitUntil: 'networkidle' });
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: 'public/swypro-supplier-capability.pdf', format: 'Letter', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
  await b.close();
  console.log('Wrote public/swypro-supplier-capability.pdf');
} finally {
  server.kill();
  spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['astro', 'preview', 'stop'], { stdio: 'ignore', shell: process.platform === 'win32' });
}
