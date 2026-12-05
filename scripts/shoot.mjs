import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT = path.resolve('docs/reference');
mkdirSync(OUT, { recursive: true });

async function waitForServer(url) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Wait for server
    }
    await new Promise((r) => globalThis.setTimeout(r, 250));
  }
  throw new Error('Preview server did not start');
}

async function main() {
  const srv = spawn('pnpm', ['preview', '--port', '4322', '--host', '127.0.0.1'], {
    stdio: 'ignore',
    detached: false,
  });

  const url = 'http://127.0.0.1:4322';
  const errors = [];

  try {
    await waitForServer(url);
    const browser = await chromium.launch();

    // 1. Desktop 1440x900 Light + Load sequence + Measurements
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: 'light',
    });
    const page = await ctx.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.screenshot({ path: path.join(OUT, 'hero-0ms.png') });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, 'hero-200ms.png') });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'hero-500ms.png') });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT, 'hero-900ms.png') });

    // Measure computed styles against Part B SPEC
    const metrics = await page.evaluate(() => {
      const container = document.querySelector('.hero-content');
      const body = document.body;
      const bio = document.querySelector('.hero-bio');
      const hl = document.querySelector('.highlight-item');
      const h1 = document.querySelector('.hero-name');
      const h2 = document.querySelector('.section-heading');
      const nav = document.querySelector('.pill-nav');
      const navItem = document.querySelector('.pill-item');
      const kbd = document.querySelector('.pill-kbd');
      const bar = document.querySelector('.announcement-bar');
      const portrait = document.querySelector('.portrait-box');
      const nameBand = document.querySelector('.name-band');
      return {
        containerWidth: container
          ? Math.round(container.getBoundingClientRect().width)
          : 0,
        bodyFontSize: getComputedStyle(body).fontSize,
        bioFontSize: bio ? getComputedStyle(bio).fontSize : '',
        highlightFontSize: hl ? getComputedStyle(hl).fontSize : '',
        h1FontSize: h1 ? getComputedStyle(h1).fontSize : '',
        h1Lines: h1
          ? Math.round(
              h1.getBoundingClientRect().height /
                parseFloat(getComputedStyle(h1).lineHeight)
            )
          : 0,
        h2FontSize: h2 ? getComputedStyle(h2).fontSize : '',
        navHeight: nav ? Math.round(nav.getBoundingClientRect().height) : 0,
        navItemFontSize: navItem ? getComputedStyle(navItem).fontSize : '',
        kbdFontSize: kbd ? getComputedStyle(kbd).fontSize : '',
        barHeight: bar ? Math.round(bar.getBoundingClientRect().height) : 0,
        portraitWidth: portrait ? Math.round(portrait.getBoundingClientRect().width) : 0,
        nameBandPadTop: nameBand ? getComputedStyle(nameBand).paddingTop : '',
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    console.log('SPEC_MEASUREMENTS:', JSON.stringify(metrics, null, 2));

    // Full-page desktop light
    await page.screenshot({
      path: path.join(OUT, 'desktop-1440-light.png'),
      fullPage: true,
    });

    // Scroll to Moments corkboard (breakout) + test plain wheel scrolls page
    const beforeScroll = await page.evaluate(() => window.scrollY);
    await page.locator('#moments').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, 'corkboard-expanded.png') });
    const midScroll = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(100);
    const afterWheel = await page.evaluate(() => window.scrollY);
    console.log('WHEEL_SCROLL_CHECK:', { beforeScroll, midScroll, afterWheel });

    // Open Lightbox on first polaroid
    await page.locator('.board-card').first().click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, 'lightbox.png') });
    await page.keyboard.press('Escape');

    // Peel corner toggle
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.locator('[data-peel-btn]').click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, 'peel-open.png') });
    await page.locator('[data-peel-close]').click();

    // Dark mode toggle
    await page.keyboard.press('t');
    await page.waitForTimeout(450);
    await page.screenshot({
      path: path.join(OUT, 'desktop-1440-dark.png'),
      fullPage: true,
    });

    // /lab and /404
    await page.goto(`${url}/lab`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT, 'lab-1440.png') });
    await page.goto(`${url}/404`, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(OUT, '404-1440.png') });

    // 2. Mobile 390x844 Light & Dark
    const mCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: 'light',
    });
    const mPage = await mCtx.newPage();
    await mPage.goto(url, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(1600);
    const mobileOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    console.log('MOBILE_OVERFLOW:', mobileOverflow);
    await mPage.screenshot({
      path: path.join(OUT, 'mobile-390-light.png'),
      fullPage: true,
    });
    await mPage.locator('[data-theme-toggle]').click();
    await mPage.waitForTimeout(300);
    await mPage.screenshot({
      path: path.join(OUT, 'mobile-390-dark.png'),
      fullPage: true,
    });

    await browser.close();
  } finally {
    srv.kill('SIGTERM');
  }

  if (errors.length > 0) {
    console.error('CONSOLE_ERRORS:', errors);
    process.exit(1);
  }
  console.log('CONSOLE_ERRORS: 0');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
