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
const headers = readFileSync(headersPath, 'utf8').replace("script-src 'self'", `script-src 'self' ${[...hashes].join(' ')}`);
writeFileSync(headersPath, headers);
console.log(`CSP: added ${hashes.size} inline script hash(es) to _headers`);
