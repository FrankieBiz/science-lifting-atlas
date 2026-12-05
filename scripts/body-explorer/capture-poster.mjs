#!/usr/bin/env node
// Capture the explorer's hero frame as the loading poster (transparent WebP).
//
//   node scripts/body-explorer/capture-poster.mjs <explore-url>
//
// The page must be served (pnpm dev or pnpm preview). The poster is rendered by
// the same camera, lights and materials as the live view, from a 0.45-aspect
// canvas, so `object-fit: contain` lines it up with the first live frame.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const [url] = process.argv.slice(2);
if (!url) {
  console.error('usage: capture-poster.mjs <explore-url>');
  process.exit(2);
}
const out = fileURLToPath(
  new URL('../../public/body-explorer/poster.webp', import.meta.url),
);
const browser = await chromium.launch({
  args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 540, height: 1200 },
  deviceScaleFactor: 1.5,
});
await page.goto(`${url}${url.includes('?') ? '&' : '?'}perf`);
await page.waitForFunction(
  () => document.querySelector('.bx')?.getAttribute('data-state') === 'ready',
);
await page.waitForTimeout(2500);
const dataUrl = /** @type {string} */ (
  await page.evaluate(() =>
    /** @type {{ bxPerf: { poster(q?: number): string } }} */ (
      /** @type {unknown} */ (window)
    ).bxPerf.poster(0.82),
  )
);
const bytes = Buffer.from(dataUrl.split(',')[1] ?? '', 'base64');
await writeFile(out, bytes);
console.log(`${out}: ${(bytes.byteLength / 1024).toFixed(1)} KiB`);
await browser.close();
