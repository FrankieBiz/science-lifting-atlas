#!/usr/bin/env node
// Capture every guided-tour step at one viewport (presentation review set).
//
//   node scripts/body-explorer/tour-shots.mjs <explore-url> <outDir> <W>x<H>[@scale] [prefix]
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [url, outDir, size = '1920x1080', prefix = 'tour'] =
  process.argv.slice(2);
if (!url || !outDir) {
  console.error('usage: tour-shots.mjs <url> <outDir> <WxH[@s]> [prefix]');
  process.exit(2);
}
const [, w, h, s] = /^(\d+)x(\d+)(?:@([\d.]+))?$/.exec(size) ?? [];
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: Number(s ?? 1),
});
/** @type {string[]} */
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto(`${url}?tour=1`);
await page.waitForFunction(
  () =>
    document.querySelector('.bx')?.getAttribute('data-state') === 'ready' &&
    document.querySelector('.bx')?.getAttribute('data-deep') === 'ready',
  null,
  { timeout: 120_000 },
);
const total = await page
  .locator('.bx-tour__count')
  .evaluate((el) => Number(el.textContent?.split('/')[1]));
for (let i = 1; i <= total; i += 1) {
  if (i > 1) await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(3200);
  const file = join(outDir, `${prefix}-${String(i).padStart(2, '0')}.png`);
  await page.screenshot({ path: file });
  console.log(file);
}
if (errors.length) console.log(errors.join('\n'));
await browser.close();
