#!/usr/bin/env node
// Walk the explorer with the keyboard only and capture what a keyboard user
// sees: tab order, focus indicators, search-to-selection, layer keys, Escape.
//
//   node scripts/body-explorer/keyboard-path.mjs <explore-url> <outDir>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [url, outDir] = process.argv.slice(2);
if (!url || !outDir) {
  console.error('usage: keyboard-path.mjs <explore-url> <outDir>');
  process.exit(2);
}
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  args: ['--use-angle=gl', '--enable-gpu'],
});
/** @type {Record<string, unknown>} */
const report = {};
for (const [label, viewport] of /** @type {const} */ ([
  ['1440', { width: 1440, height: 900 }],
  ['390', { width: 390, height: 844 }],
])) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.goto(url);
  await page.waitForFunction(
    () => document.querySelector('.bx')?.getAttribute('data-state') === 'ready',
  );
  await page.waitForTimeout(800);
  /** @type {string[]} */
  const order = [];
  for (let i = 0; i < 14; i += 1) {
    await page.keyboard.press('Tab');
    order.push(
      await page.evaluate(() => {
        const el = /** @type {HTMLElement} */ (document.activeElement);
        const rect = el.getBoundingClientRect();
        const visible =
          rect.width > 0 && getComputedStyle(el).visibility !== 'hidden';
        return `${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 24) ?? el.tagName}${visible ? '' : ' (INVISIBLE)'}`;
      }),
    );
    if (i === 6)
      await page.screenshot({ path: join(outDir, `kbd-${label}-tab7.png`) });
  }
  await page.focus('.bx-canvas');
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(600);
  await page.screenshot({
    path: join(outDir, `kbd-${label}-viewer-focus.png`),
  });
  await page.keyboard.press('/');
  await page.keyboard.type('rear delt');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1600);
  await page.screenshot({ path: join(outDir, `kbd-${label}-selected.png`) });
  const afterSelect = await page.evaluate(() =>
    document.activeElement?.textContent?.trim(),
  );
  /** @type {string[]} */
  const sheetOrder = [];
  for (let i = 0; i < 8; i += 1) {
    await page.keyboard.press('Tab');
    sheetOrder.push(
      await page.evaluate(() => {
        const el = /** @type {HTMLElement} */ (document.activeElement);
        const style = getComputedStyle(
          el.closest('.bx-viewtools, .bx-layers, .bx-sheet') ?? el,
        );
        return `${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 24)}${style.opacity === '0' ? ' (INVISIBLE)' : ''}`;
      }),
    );
  }
  await page.keyboard.press('Escape');
  report[label] = { order, afterSelect, sheetOrder };
  await page.close();
}
await writeFile(
  join(outDir, 'keyboard-path.json'),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.log(JSON.stringify(report, null, 2));
await browser.close();
