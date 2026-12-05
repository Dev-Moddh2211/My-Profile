import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const PATTERNS_FILE = existsSync(path.resolve('.privacy-patterns'))
  ? path.resolve('.privacy-patterns')
  : path.resolve('.privacy-patterns.example');

const patterns = readFileSync(PATTERNS_FILE, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));

const ROOTS = ['src', 'dist'].filter((d) => existsSync(path.resolve(d)));
const TEXT_EXT = /\.(astro|ts|tsx|js|mjs|json|md|mdx|html|css|txt|xml)$/i;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full, out);
    } else if (TEXT_EXT.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

let hits = 0;
for (const root of ROOTS) {
  for (const file of walk(path.resolve(root))) {
    const text = readFileSync(file, 'utf8');
    for (const pat of patterns) {
      if (text.includes(pat)) {
        console.error(
          `[privacy] Forbidden pattern "${pat}" found in ${path.relative(process.cwd(), file)}`
        );
        hits++;
      }
    }
  }
}

if (hits > 0) {
  console.error(`[privacy] Failed with ${hits} forbidden match(es).`);
  process.exit(1);
}

console.log(`[privacy] Scanned ${ROOTS.join(', ')}: 0 forbidden pattern matches.`);
