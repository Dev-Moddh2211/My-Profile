import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const VERCEL_JSON = path.resolve('vercel.json');

function walkHtml(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      walkHtml(full, out);
    } else if (entry.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

if (!existsSync(DIST) || !existsSync(VERCEL_JSON)) {
  process.exit(0);
}

const hashes = new Set();
for (const file of walkHtml(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(
    /<script(?![^>]*\ssrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi
  )) {
    const body = match[1];
    if (!body.trim()) continue;
    const digest = createHash('sha256').update(body, 'utf8').digest('base64');
    hashes.add(`'sha256-${digest}'`);
  }
}

const vercel = JSON.parse(readFileSync(VERCEL_JSON, 'utf8'));
const catchAll = vercel.headers?.find((h) => h.source === '/(.*)');
const cspHeader = catchAll?.headers?.find((h) => h.key === 'Content-Security-Policy');
if (cspHeader) {
  const scriptSrc = ["'self'", ...Array.from(hashes).sort()].join(' ');
  cspHeader.value = `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.web3forms.com; script-src ${scriptSrc}; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://api.web3forms.com`;
  writeFileSync(VERCEL_JSON, JSON.stringify(vercel, null, 2) + '\n');
  console.log(
    `[csp] Updated vercel.json with ${hashes.size} inline script SHA-256 hash(es).`
  );
}
