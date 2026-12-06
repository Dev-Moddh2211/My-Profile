import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outDir = path.join(root, 'public/images/projects');
const dataPath = path.join(root, 'src/data/project-previews.generated.json');
const sources = {
  'code-arena': 'photo/main.png',
  'mutual-fund-intelligence': 'photo/hero-dashboard.png',
};

await mkdir(outDir, { recursive: true });
const previews = {};

for (const [slug, relative] of Object.entries(sources)) {
  const source = path.join(root, relative);
  const base = sharp(source).resize(960, 600, { fit: 'cover', position: 'centre' });
  const avif = `${slug}.avif`;
  const webp = `${slug}.webp`;
  await Promise.all([
    base.clone().avif({ quality: 42, effort: 6 }).toFile(path.join(outDir, avif)),
    base.clone().webp({ quality: 52, effort: 6 }).toFile(path.join(outDir, webp)),
  ]);
  const lqip = await sharp(source)
    .resize(16, 10, { fit: 'cover' })
    .blur(2)
    .webp({ quality: 28 })
    .toBuffer();
  previews[slug] = {
    image: `/images/projects/${avif}`,
    fallback: `/images/projects/${webp}`,
    lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
    aspectRatio: '16 / 10',
  };
}

await writeFile(dataPath, `${JSON.stringify(previews, null, 2)}\n`);
console.log('[project-previews] Generated AVIF/WebP previews and LQIP data.');
