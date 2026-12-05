import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const INPUT = path.resolve('src/assets/portrait/original.png');
const OUT_DIR = path.resolve('src/assets/portrait');

// 3x display size for 192px wide portrait = 576px
const CLEAN_SIZE = 576;
const UPSCALE_SIZE = 384; // Exact integer multiple of 48 (x8) and 96 (x4)

// Bayer 4x4 threshold matrix normalized to [-0.5, 0.5]
const BAYER_4X4 = [
  [0 / 16 - 0.5, 8 / 16 - 0.5, 2 / 16 - 0.5, 10 / 16 - 0.5],
  [12 / 16 - 0.5, 4 / 16 - 0.5, 14 / 16 - 0.5, 6 / 16 - 0.5],
  [3 / 16 - 0.5, 11 / 16 - 0.5, 1 / 16 - 0.5, 9 / 16 - 0.5],
  [15 / 16 - 0.5, 7 / 16 - 0.5, 13 / 16 - 0.5, 5 / 16 - 0.5],
];

async function makePixelLayer(basePipeline, cells, outFile) {
  const { data, info } = await basePipeline
    .clone()
    .resize(cells, cells, { kernel: sharp.kernel.cubic })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const spread = 14; // Light ordered dither amplitude

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = data[idx + 3];
      // Snap alpha per cell (threshold 0.5 -> 128)
      if (a < 128) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      data[idx + 3] = 255;
      const b = BAYER_4X4[y & 3][x & 3] * spread;
      data[idx] = Math.min(255, Math.max(0, Math.round(data[idx] + b)));
      data[idx + 1] = Math.min(255, Math.max(0, Math.round(data[idx + 1] + b)));
      data[idx + 2] = Math.min(255, Math.max(0, Math.round(data[idx + 2] + b)));
    }
  }

  // Quantize to ~32 colors (median-cut) with no extra diffusion, then exact integer nearest-neighbor upscale
  const quantized = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .png({ palette: true, colours: 32, dither: 0 })
    .toBuffer();

  const factor = Math.round(UPSCALE_SIZE / cells);
  await sharp(quantized)
    .resize(cells * factor, cells * factor, { kernel: sharp.kernel.nearest })
    .webp({ lossless: true, effort: 6 })
    .toFile(outFile);
}

async function main() {
  if (!existsSync(INPUT)) {
    console.warn('[pixelate] Skipping: src/assets/portrait/original.png not found.');
    return;
  }

  // Trim bounding-box artifacts and crop tight upper-body square
  const trimmed = await sharp(INPUT).trim({ threshold: 20 }).toBuffer();
  const meta = await sharp(trimmed).metadata();
  const srcW = meta.width ?? CLEAN_SIZE;
  const srcH = meta.height ?? CLEAN_SIZE;
  const cropSize = Math.min(srcW, Math.round(srcH * 0.48));
  const left = Math.max(0, Math.floor((srcW - cropSize) / 2));

  const base = sharp(trimmed)
    .extract({ left, top: 0, width: cropSize, height: cropSize })
    .resize(CLEAN_SIZE, CLEAN_SIZE, { fit: 'cover', position: 'top' });

  await base
    .clone()
    .avif({ quality: 60, effort: 6 })
    .toFile(path.join(OUT_DIR, 'clean.avif'));

  await base
    .clone()
    .webp({ quality: 82, alphaQuality: 92, effort: 6 })
    .toFile(path.join(OUT_DIR, 'clean.webp'));

  await makePixelLayer(base, 48, path.join(OUT_DIR, 'base.webp'));
  await makePixelLayer(base, 96, path.join(OUT_DIR, 'mid.webp'));

  console.log(
    '[pixelate] Generated base.webp (48c), mid.webp (96c), clean.avif, clean.webp.'
  );
}

main().catch((err) => {
  console.error('[pixelate] Failed:', err);
  process.exit(1);
});
