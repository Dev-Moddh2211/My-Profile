import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const pendingItems = [
  'EmotionChain results framing (64.9% vs 61.8% label-order caveat) — marked status: pending; /lab leakage widget skipped until confirmed in docs/PROFILE.md.',
  'ICPC rank wording (177 out of 2,248 teams — online vs regional round still needs confirmation in docs/PROFILE.md).',
  'JEE Main Mathematics percentile (98.8) — marked status: pending.',
  'LeetCode handle — marked verified: false / status: pending.',
];

const blogFiles = readdirSync(path.resolve('src/content/blog')).filter((f) =>
  /\.(md|mdx)$/.test(f)
);
const published = blogFiles.filter((f) => {
  const txt = readFileSync(path.resolve('src/content/blog', f), 'utf8');
  return !/^draft:\s*true/m.test(txt);
});

if (published.length === 0) {
  pendingItems.push('Writing: 0 published posts (hidden in production).');
}

for (const item of pendingItems) {
  console.warn(`[todo] ${item}`);
}
