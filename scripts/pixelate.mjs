import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INPUT = path.resolve('src/assets/portrait/original.png');
const OUT_DIR = path.resolve('src/assets/portrait');

// 2x display size for 136px wide portrait
const TARGET_SIZE = 272;
const LEVELS = [16, 34, 64];

async function main() {
  if (!existsSync(INPUT)) {
    console.warn('[pixelate] Skipping: src/assets/portrait/original.png not found.');
    return;
  }

  const trimmedBuffer = await sharp(INPUT).trim().toBuffer();
  const meta = await sharp(trimmedBuffer).metadata();
  const srcW = meta.width ?? TARGET_SIZE;
  const srcH = meta.height ?? TARGET_SIZE;
  const cropSize = Math.min(srcW, Math.round(srcH * 0.5));
  const left = Math.max(0, Math.floor((srcW - cropSize) / 2));

  const basePortrait = sharp(trimmedBuffer)
    .extract({ left, top: 0, width: cropSize, height: cropSize })
    .resize(TARGET_SIZE, TARGET_SIZE, { fit: 'cover', position: 'top' });

  await basePortrait
    .clone()
    .webp({ quality: 84, alphaQuality: 92, effort: 6 })
    .toFile(path.join(OUT_DIR, 'clean.webp'));

  for (const cells of LEVELS) {
    const small = await basePortrait
      .clone()
      .resize(cells, cells, { kernel: sharp.kernel.lanczos3 })
      .png({ palette: true, colours: cells <= 16 ? 24 : cells <= 34 ? 40 : 64 })
      .toBuffer();

    await sharp(small)
      .resize(TARGET_SIZE, TARGET_SIZE, { kernel: sharp.kernel.nearest })
      .webp({ lossless: false, quality: 88, nearLossless: true, alphaQuality: 92 })
      .toFile(path.join(OUT_DIR, `pixel-${cells}.webp`));
  }

  console.log('[pixelate] Generated clean.webp and pixel-{16,34,64}.webp (272x272).');
}

main().catch((err) => {
  console.error('[pixelate] Failed:', err);
  process.exit(1);
});
