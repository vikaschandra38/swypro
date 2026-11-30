// Post-build: hash every inline <script> in dist/**/*.html and add the hashes
// to the Content-Security-Policy in dist/_headers, so script-src can stay 'self'.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
});
const hashes = new Set();
for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  }
}
const headersPath = join(dist, '_headers');
let headers = readFileSync(headersPath, 'utf8').replace("script-src 'self'", `script-src 'self' ${[...hashes].join(' ')}`);
// Allow only the form service actually configured for this build.
const mode = process.env.PUBLIC_FORMS_MODE || 'test';
const formOrigin = mode === 'worker' && process.env.PUBLIC_FORMS_ENDPOINT ? new URL(process.env.PUBLIC_FORMS_ENDPOINT).origin : mode === 'formsubmit' ? 'https://formsubmit.co' : '';
headers = headers.replace("connect-src 'self' https://formsubmit.co;", `connect-src 'self'${formOrigin ? ' ' + formOrigin : ''};`).replace("form-action 'self' https://formsubmit.co mailto:;", `form-action 'self'${formOrigin ? ' ' + formOrigin : ''} mailto:;`);
if (mode === 'worker' && process.env.PUBLIC_TURNSTILE_SITE_KEY) headers = headers.replace("script-src 'self'", "script-src 'self' https://challenges.cloudflare.com").replace("frame-ancestors 'none';", "frame-src https://challenges.cloudflare.com; frame-ancestors 'none';");
console.log(`CSP: forms mode ${mode}${formOrigin ? ' via ' + formOrigin : ' (no external form service)'}`);
writeFileSync(headersPath, headers);
console.log(`CSP: added ${hashes.size} inline script hash(es) to _headers`);
