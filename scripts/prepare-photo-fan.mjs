import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const source = readFileSync('src/data/polaroids.ts', 'utf8');
const imports = new Map(
  [...source.matchAll(/import\s+(\w+)\s+from\s+'@\/assets\/moments\/([^']+)'/g)].map(
    ([, name, file]) => [name, `src/assets/moments/${file}`]
  )
);
const entries = [...source.matchAll(/\{\s*id:\s*'([^']+)'([\s\S]*?)\n\s*\}/g)].map(
  ([, id, body]) => ({ id, image: body.match(/image:\s*(\w+)/)?.[1] })
);
const outDir = path.resolve('public/images/fan');
mkdirSync(outDir, { recursive: true });
const previews = {};

for (const entry of entries) {
  const input = imports.get(entry.image);
  if (!input || !existsSync(input))
    throw new Error(`Missing Moments image for ${entry.id}`);
  const pipeline = sharp(input).rotate().resize({ width: 400, withoutEnlargement: true });
  let full;
  for (const quality of [68, 62, 56, 50, 44, 38]) {
    full = await pipeline
      .clone()
      .webp({ quality, effort: 6, smartSubsample: true })
      .toBuffer();
    if (full.byteLength <= 18 * 1024) break;
  }
  if (full.byteLength > 18 * 1024) {
    full = await sharp(input)
      .rotate()
      .resize({ width: 360, withoutEnlargement: true })
      .webp({ quality: 42, effort: 6 })
      .toBuffer();
  }
  if (full.byteLength > 18 * 1024)
    throw new Error(`${entry.id} fan image exceeds 18KB (${full.byteLength} bytes)`);
  writeFileSync(path.join(outDir, `${entry.id}.webp`), full);

  const lqip = await sharp(input)
    .rotate()
    .resize({ width: 12, withoutEnlargement: true })
    .webp({ quality: 22, effort: 6 })
    .toBuffer();
  const metadata = await sharp(input).metadata();
  previews[entry.id] = {
    src: `/images/fan/${entry.id}.webp`,
    preview: `data:image/webp;base64,${lqip.toString('base64')}`,
    width: 400,
    height: Math.round((400 * (metadata.height ?? 1)) / (metadata.width ?? 1)),
  };
}

writeFileSync(
  'src/data/fan-previews.generated.json',
  `${JSON.stringify(previews, null, 2)}\n`
);
console.log(`[photo-fan] Prepared ${entries.length} compressed photos and previews.`);
