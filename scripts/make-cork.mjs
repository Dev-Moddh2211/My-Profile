import { mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT_DIR = path.resolve('src/assets/cork');
mkdirSync(OUT_DIR, { recursive: true });
const OUT_FILE = path.join(OUT_DIR, 'cork-tile.webp');

const SIZE = 256;

async function main() {
  // Deterministic PRNG for tileable cork speckle
  let seed = 20261206;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const buf = Buffer.alloc(SIZE * SIZE * 3);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const n = (rand() - 0.5) * 34;
    const fleck = rand() < 0.08 ? -22 : rand() > 0.94 ? 16 : 0;
    const r = Math.min(255, Math.max(0, Math.round(185 + n + fleck)));
    const g = Math.min(255, Math.max(0, Math.round(139 + n * 0.8 + fleck)));
    const b = Math.min(255, Math.max(0, Math.round(87 + n * 0.6 + fleck)));
    buf[i * 3] = r;
    buf[i * 3 + 1] = g;
    buf[i * 3 + 2] = b;
  }

  await sharp(buf, { raw: { width: SIZE, height: SIZE, channels: 3 } })
    .webp({ quality: 42, effort: 6 })
    .toFile(OUT_FILE);

  console.log('[make-cork] Generated src/assets/cork/cork-tile.webp (256x256).');
}

main().catch((err) => {
  console.error('[make-cork] Failed:', err);
  process.exit(1);
});
