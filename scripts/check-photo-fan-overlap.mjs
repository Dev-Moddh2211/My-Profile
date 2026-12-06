import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const server = spawn('pnpm', ['preview', '--host', '127.0.0.1', '--port', '4327'], {
  stdio: 'ignore',
});
const url = 'http://127.0.0.1:4327';
const wait = (ms) => new Promise((resolve) => globalThis.setTimeout(resolve, ms));

try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(url)).ok) break;
    } catch {
      // Preview server is not ready yet.
    }
    await wait(250);
  }
  const browser = await chromium.launch();
  const failures = [];
  for (const [width, height] of [
    [900, 700],
    [1209, 756],
    [1440, 800],
    [1440, 900],
    [1920, 1000],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${url}/?intro=1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    const collisions = await page.evaluate(() => {
      const selectors = ['.name-band', '.hero-bio', '.highlights-grid', '.site-header'];
      const blocks = selectors.map((selector) => [
        selector,
        document.querySelector(selector)?.getBoundingClientRect(),
      ]);
      return Array.from(document.querySelectorAll('[data-fan-item]'))
        .filter((item) => getComputedStyle(item).display !== 'none')
        .flatMap((item) => {
          const card = item.getBoundingClientRect();
          return blocks.flatMap(([selector, block]) => {
            if (!block) return [];
            const hit =
              card.left < block.right &&
              card.right > block.left &&
              card.top < block.bottom &&
              card.bottom > block.top;
            return hit ? [{ item: item.dataset.photoId, selector }] : [];
          });
        });
    });
    if (collisions.length) failures.push({ width, height, collisions });
    console.log(
      `${width}x${height}: ${collisions.length ? JSON.stringify(collisions) : 'clear'}`
    );
    await page.close();
  }
  await browser.close();
  if (failures.length) process.exitCode = 1;
} finally {
  server.kill('SIGTERM');
}
