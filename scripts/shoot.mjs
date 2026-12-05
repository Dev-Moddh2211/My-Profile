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

async function measureViewport(page, width) {
  return page.evaluate((vpWidth) => {
    const container =
      document.querySelector('.hero-content') || document.querySelector('.container');
    const h1 = document.querySelector('.hero-name');
    const portrait = document.querySelector('[data-portrait]');
    const railLeft = document.querySelector('.v-rail--left');
    const tickRail = document.querySelector('.tick-rail');
    const boardFrame = document.querySelector('.corkboard-frame');

    const cRect = container ? container.getBoundingClientRect() : null;
    const rRect = railLeft ? railLeft.getBoundingClientRect() : null;
    const tRect = tickRail ? tickRail.getBoundingClientRect() : null;
    const tVisible = tickRail ? getComputedStyle(tickRail).display !== 'none' : false;
    const tickCollision =
      tVisible && rRect && tRect ? tRect.right > rRect.left - 8 : false;

    return {
      viewport: vpWidth,
      containerWidth: cRect ? Math.round(cRect.width) : 0,
      h1FontSize: h1 ? getComputedStyle(h1).fontSize : '',
      h1ScrollW: h1 ? h1.scrollWidth : 0,
      h1ClientW: h1 ? h1.clientWidth : 0,
      h1FitsOneLine: h1 ? h1.scrollWidth <= h1.clientWidth + 1 : false,
      portraitSize: portrait ? Math.round(portrait.getBoundingClientRect().width) : 0,
      boardExpandedW: boardFrame
        ? Math.round(boardFrame.getBoundingClientRect().width)
        : 0,
      tickVisible: tVisible,
      tickCollision,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  }, width);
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

    // 1. Multi-viewport measurements + light/dark captures
    const desktopWidths = [900, 1209, 1440, 1920];
    const table = [];

    for (const width of desktopWidths) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: 'light',
      });
      const page = await ctx.newPage();
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(`[${width}] ${msg.text()}`);
      });
      page.on('pageerror', (err) => errors.push(`[${width}] ${err.message}`));

      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(900);
      const m = await measureViewport(page, width);
      table.push(m);

      if (width !== 900) {
        await page.screenshot({
          path: path.join(OUT, `after-${width}-light.png`),
        });
        await page.keyboard.press('t');
        await page.waitForTimeout(350);
        await page.screenshot({
          path: path.join(OUT, `after-${width}-dark.png`),
        });
      }
      await ctx.close();
    }

    // 2. Portrait lens hover frames + tilt + swell + board scroll growth at 1440x900
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      colorScheme: 'light',
    });
    const page = await ctx.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[1440-interact] ${msg.text()}`);
    });
    page.on('pageerror', (err) => errors.push(`[1440-interact] ${err.message}`));

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Wait for portrait-lens idle enhancement
    await page.waitForTimeout(400);
    const pBox = await page.locator('[data-portrait]').boundingBox();
    if (pBox) {
      // 6 hover frames across portrait + 1 click-swell frame
      const points = [
        [0.2, 0.3],
        [0.4, 0.4],
        [0.6, 0.5],
        [0.75, 0.35],
        [0.5, 0.65],
        [0.3, 0.7],
      ];
      for (let i = 0; i < points.length; i++) {
        const [fx, fy] = points[i];
        await page.mouse.move(pBox.x + pBox.width * fx, pBox.y + pBox.height * fy);
        await page.waitForTimeout(90);
        await page.screenshot({
          path: path.join(OUT, `portrait-lens-${i + 1}.png`),
          clip: {
            x: Math.max(0, pBox.x - 24),
            y: Math.max(0, pBox.y - 24),
            width: pBox.width + 48,
            height: pBox.height + 48,
          },
        });
      }
      await page.mouse.click(pBox.x + pBox.width * 0.5, pBox.y + pBox.height * 0.5);
      await page.waitForTimeout(240);
      await page.screenshot({
        path: path.join(OUT, 'portrait-lens-swell.png'),
        clip: {
          x: Math.max(0, pBox.x - 24),
          y: Math.max(0, pBox.y - 24),
          width: pBox.width + 48,
          height: pBox.height + 48,
        },
      });
      await page.mouse.move(10, 10);
      await page.waitForTimeout(150);
    }

    // Scroll-growing Moments board as it enters viewport (0%, 25%, 50%, 100%)
    const runwayBox = await page.evaluate(() => {
      const runway = document.querySelector('.cork-runway');
      if (!runway) return null;
      const r = runway.getBoundingClientRect();
      return {
        top: r.top + window.scrollY,
        travel: Math.max(1, r.height - (window.innerHeight || 900)),
        vh: window.innerHeight || 900,
      };
    });

    const boardMeasurements = [];
    if (runwayBox) {
      // entryP = (vh - r.top) / (vh * 0.72), so r.top = vh -> 0%, r.top = 0.28*vh -> 100%
      const startY = Math.max(0, runwayBox.top - runwayBox.vh * 0.9);
      const endY = runwayBox.top;
      for (const pct of [0, 0.25, 0.5, 1]) {
        const targetY = Math.round(startY + (endY - startY) * pct);
        await page.evaluate((y) => window.scrollTo(0, y), targetY);
        await page.waitForTimeout(220);
        const bm = await page.evaluate((p) => {
          const frame = document.querySelector('.corkboard-frame');
          const exit = document.querySelector('.corkboard-exit');
          const r = frame ? frame.getBoundingClientRect() : null;
          return {
            phase: `enter-${Math.round(p * 100)}%`,
            frameWidth: r ? Math.round(r.width) : 0,
            frameHeight: r ? Math.round(r.height) : 0,
            cssP: frame ? frame.style.getPropertyValue('--p') : '',
            cssExit: exit ? exit.style.getPropertyValue('--exit') : '',
            expanded: document.documentElement.dataset.boardExpanded || 'false',
          };
        }, pct);
        boardMeasurements.push(bm);
        await page.screenshot({
          path: path.join(OUT, `board-growth-${Math.round(pct * 100)}.png`),
        });
      }

      // Exit shrink when scrolling past the runway
      for (const ep of [0.7, 1]) {
        const targetY = Math.round(runwayBox.top + runwayBox.travel * ep);
        await page.evaluate((y) => window.scrollTo(0, y), targetY);
        await page.waitForTimeout(220);
        const bm = await page.evaluate((p) => {
          const frame = document.querySelector('.corkboard-frame');
          const exit = document.querySelector('.corkboard-exit');
          const r = frame ? frame.getBoundingClientRect() : null;
          return {
            phase: `exit-${Math.round(p * 100)}%`,
            frameWidth: r ? Math.round(r.width) : 0,
            frameHeight: r ? Math.round(r.height) : 0,
            cssP: frame ? frame.style.getPropertyValue('--p') : '',
            cssExit: exit ? exit.style.getPropertyValue('--exit') : '',
            expanded: document.documentElement.dataset.boardExpanded || 'false',
          };
        }, ep);
        boardMeasurements.push(bm);
        await page.screenshot({
          path: path.join(OUT, `board-exit-${Math.round(ep * 100)}.png`),
        });
      }
      // Restore to expanded state for wheel check
      await page.evaluate((y) => window.scrollTo(0, y), runwayBox.top);
      await page.waitForTimeout(150);
    }

    // Capture #competitions section (Codeforces above/before CodeChef)
    await page.locator('#competitions').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, 'competitions-1440.png') });

    // Audit external links clickability & target="_blank"
    const extLinksAudit = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href^="http"]'));
      return links.map((a) => {
        const rect = a.getBoundingClientRect();
        const visible = rect.width > 0 && rect.height > 0;
        return {
          text: (a.textContent || '').trim().slice(0, 32),
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          visible,
        };
      });
    });

    // Test all 5 Lab experiments end-to-end on /lab
    await page.goto(`${url}/lab`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);

    // Exp 01: Bayes guess
    await page.locator('[data-bayes-guess="8.33"]').click();
    await page.waitForTimeout(150);
    const bayesPpv = await page.locator('[data-bayes-ppv]').textContent();

    // Exp 02: Monty Hall
    await page.locator('#exp-02').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('[data-monty-door="0"]').click();
    await page.locator('[data-monty-switch]').click();
    await page.locator('[data-monty-sim="1000"]').click();
    const montyTotal = await page.locator('[data-monty-total]').textContent();

    // Exp 03: Birthday Paradox
    await page.locator('#exp-03').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('[data-bday-guess-input]').fill('25');
    await page.locator('[data-bday-guess-form] button[type="submit"]').click();
    await page.locator('[data-bday-run="100"]').click();
    const bdayTrials = await page.locator('[data-bday-trials]').textContent();

    // Exp 04: Nim
    await page.locator('#exp-04').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('[data-nim-hint]').click();
    const nimHint = await page.locator('[data-nim-hint-box]').textContent();

    // Exp 05: Make 24
    await page.locator('#exp-05').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.locator('[data-m24-input]').fill('8 / (3 - 8 / 3)');
    await page.locator('[data-m24-form] button[type="submit"]').click();
    const m24Feedback = await page.locator('[data-m24-feedback]').textContent();

    const labProgress = await page.locator('[data-lab-progress]').textContent();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, 'lab-1440-light.png') });
    await page.keyboard.press('t');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(OUT, 'lab-1440-dark.png') });

    console.log(
      '\n=== LAB E2E & LINKS AUDIT ===\n',
      JSON.stringify(
        {
          extLinksCount: extLinksAudit.length,
          extLinksMissingTarget: extLinksAudit.filter((l) => l.target !== '_blank'),
          bayesPpv,
          montyTotal,
          bdayTrials,
          nimHint: (nimHint || '').slice(0, 60),
          m24Feedback,
          labProgress,
        },
        null,
        2
      )
    );

    // Wheel scroll check while over board
    const beforeWheel = await page.evaluate(() => window.scrollY);
    await page.mouse.move(720, 450);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(120);
    const afterWheel = await page.evaluate(() => window.scrollY);

    // Check pet vs dock horizontal separation
    const petDockSep = await page.evaluate(() => {
      const dock = document.getElementById('bottom-dock');
      const pet = document.querySelector('.pixel-pet');
      if (!dock || !pet) return { present: false };
      const d = dock.getBoundingClientRect();
      const p = pet.getBoundingClientRect();
      const gap = Math.max(d.left - p.right, p.left - d.right);
      return { present: true, gapPx: Math.round(gap) };
    });

    await ctx.close();

    // 3. Mobile 390x844 Light & Dark + Touch tap on portrait
    const mCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      colorScheme: 'light',
    });
    const mPage = await mCtx.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`[390] ${msg.text()}`);
    });
    mPage.on('pageerror', (err) => errors.push(`[390] ${err.message}`));

    await mPage.goto(url, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(1200);
    const mobileMetrics = await measureViewport(mPage, 390);
    table.push(mobileMetrics);

    await mPage.locator('[data-portrait]').tap();
    await mPage.waitForTimeout(250);
    const touchRevealed = await mPage.evaluate(() => {
      const el = document.querySelector('[data-portrait]');
      return el ? el.classList.contains('is-clean') : false;
    });
    await mPage.screenshot({ path: path.join(OUT, 'after-390-light.png') });
    await mPage.locator('[data-theme-toggle]').click();
    await mPage.waitForTimeout(300);
    await mPage.screenshot({ path: path.join(OUT, 'after-390-dark.png') });
    await mCtx.close();

    // 4. Reduced Motion + Keyboard-only focus check
    const rCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rPage = await rCtx.newPage();
    await rPage.goto(url, { waitUntil: 'networkidle' });
    await rPage.waitForTimeout(500);
    await rPage.locator('[data-portrait]').focus();
    await rPage.waitForTimeout(150);
    const reducedFocused = await rPage.evaluate(() => {
      return document.activeElement?.hasAttribute('data-portrait') ?? false;
    });
    await rCtx.close();

    await browser.close();

    console.log('\n=== VIEWPORT MEASUREMENTS ===');
    console.table(table);
    console.log('\n=== BOARD GROWTH MEASUREMENTS ===');
    console.table(boardMeasurements);
    console.log('\n=== INTERACTION CHECKS ===');
    console.log(
      JSON.stringify(
        {
          wheelScrollCheck: {
            beforeWheel,
            afterWheel,
            scrolled: afterWheel > beforeWheel,
          },
          petDockSep,
          touchRevealed,
          reducedFocused,
        },
        null,
        2
      )
    );

    const failedH1 = table.filter((row) => row.viewport >= 900 && !row.h1FitsOneLine);
    if (failedH1.length > 0) {
      console.error('H1_WRAP_FAILURE:', failedH1);
      process.exit(1);
    }
    const overflowRows = table.filter((row) => row.overflowX);
    if (overflowRows.length > 0) {
      console.error('OVERFLOW_X_FAILURE:', overflowRows);
      process.exit(1);
    }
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
