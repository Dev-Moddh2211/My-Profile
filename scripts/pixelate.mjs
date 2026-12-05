import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INPUT = path.resolve('src/assets/portrait/original.png');
const OUT_DIR = path.resolve('src/assets/portrait');
const CLEAN_OUT = path.join(OUT_DIR, 'clean.webp');
const PIXEL_OUT = path.join(OUT_DIR, 'pixelated.webp');

// 2x display size for ~220px wide portrait
const TARGET_WIDTH = 440;
const TARGET_HEIGHT = 440;
const PIXEL_CELLS = 56;

async function main() {
  if (!existsSync(INPUT)) {
    console.warn('[pixelate] Skipping: src/assets/portrait/original.png not found.');
    return;
  }

  // Trim transparent padding, then crop tight head-and-shoulders square from the top.
  const trimmedBuffer = await sharp(INPUT).trim().toBuffer();
  const meta = await sharp(trimmedBuffer).metadata();
  const srcW = meta.width ?? TARGET_WIDTH;
  const srcH = meta.height ?? TARGET_HEIGHT;
  const cropSize = Math.min(srcW, Math.round(srcH * 0.5));
  const left = Math.max(0, Math.floor((srcW - cropSize) / 2));

  const basePortrait = sharp(trimmedBuffer)
    .extract({ left, top: 0, width: cropSize, height: cropSize })
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { fit: 'cover', position: 'top' });

  await basePortrait
    .clone()
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(CLEAN_OUT);

  // Downsample to ~40 cells wide, then nearest-neighbor upscale back to 440x440
  const smallBuffer = await basePortrait
    .clone()
    .resize(PIXEL_CELLS, PIXEL_CELLS, { kernel: sharp.kernel.lanczos3 })
    .png({ palette: true, colours: 64 })
    .toBuffer();

  await sharp(smallBuffer)
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { kernel: sharp.kernel.nearest })
    .webp({ lossless: false, quality: 88, nearLossless: true, alphaQuality: 90 })
    .toFile(PIXEL_OUT);

  console.log('[pixelate] Generated clean.webp and pixelated.webp (440x440).');
}

main().catch((err) => {
  console.error('[pixelate] Failed:', err);
  process.exit(1);
});
