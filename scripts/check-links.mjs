import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');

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

if (!existsSync(DIST)) {
  console.error('[links] dist/ does not exist. Run pnpm build first.');
  process.exit(1);
}

const htmlFiles = walkHtml(DIST);
const idsByRoute = new Map();

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const ids = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
    ids.add(m[1]);
  }
  idsByRoute.set(rel, ids);
  if (rel !== '/' && rel.endsWith('/')) {
    idsByRoute.set(rel.slice(0, -1), ids);
  }
}

let broken = 0;

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');

  for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1];
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:')
    ) {
      continue;
    }

    const [rawPath, hash] = href.split('#');
    const targetRoute = rawPath === '' ? rel : rawPath;

    if (rawPath && /\.[a-z0-9]+$/i.test(rawPath)) {
      const assetPath = path.join(DIST, rawPath.replace(/^\//, ''));
      if (!existsSync(assetPath)) {
        console.error(`[links] Broken asset in ${rel}: ${href}`);
        broken++;
      }
      continue;
    }

    const normalized = targetRoute.startsWith('/') ? targetRoute : `/${targetRoute}`;
    const targetIds = idsByRoute.get(normalized) ?? idsByRoute.get(`${normalized}/`);
    if (!targetIds) {
      console.error(`[links] Broken route in ${rel}: ${href}`);
      broken++;
      continue;
    }

    if (hash && !targetIds.has(hash)) {
      console.error(`[links] Broken anchor in ${rel}: ${href}`);
      broken++;
    }
  }
}

if (broken > 0) {
  console.error(`[links] Found ${broken} broken internal link(s).`);
  process.exit(1);
}

console.log(`[links] Checked ${htmlFiles.length} HTML files: 0 broken links.`);
