#!/usr/bin/env node
// Capture the explorer's hero frame as the loading posters (transparent WebP).
//
//   node scripts/body-explorer/capture-poster.mjs <explore-url>
//
// The page must be served (pnpm dev or pnpm preview). Posters come from the
// same camera, lights and materials as the live view: `poster.webp` from a
// narrow portrait canvas (shown with object-fit: contain) and
// `poster-wide.webp` from a 16:10 canvas with the desktop headline offset
// (shown with object-fit: cover), so the first live frame lines up.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const [url] = process.argv.slice(2);
if (!url) {
  console.error('usage: capture-poster.mjs <explore-url>');
  process.exit(2);
}
const browser = await chromium.launch({
  args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
});
for (const [name, viewport, scale, quality] of /** @type {const} */ ([
  ['poster.webp', { width: 540, height: 1200 }, 1.5, 0.82],
  ['poster-wide.webp', { width: 1440, height: 900 }, 1, 0.8],
])) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  await page.goto(`${url}${url.includes('?') ? '&' : '?'}perf&static`);
  await page.waitForFunction(
    () => document.querySelector('.bx')?.getAttribute('data-deep') === 'ready',
  );
  await page.waitForTimeout(2500);
  const dataUrl = /** @type {string} */ (
    await page.evaluate(
      (q) =>
        /** @type {{ bxPerf: { poster(q?: number): string } }} */ (
          /** @type {unknown} */ (window)
        ).bxPerf.poster(q),
      quality,
    )
  );
  const bytes = Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
  const out = fileURLToPath(
    new URL(`../../public/body-explorer/${name}`, import.meta.url),
  );
  await writeFile(out, bytes);
  console.log(`${out}: ${(bytes.byteLength / 1024).toFixed(1)} KiB`);
  await page.close();
}
await browser.close();
