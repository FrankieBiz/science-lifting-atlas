#!/usr/bin/env node
// Headless frame-time proxy for the explorer (not a phone measurement).
//
//   node scripts/body-explorer/measure.mjs <explore-url> [hardware|swiftshader]
import { chromium } from '@playwright/test';

const [url, gl = 'hardware'] = process.argv.slice(2);
if (!url) {
  console.error('usage: measure.mjs <explore-url> [hardware|swiftshader]');
  process.exit(2);
}
const args =
  gl === 'swiftshader'
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
/** @type {Record<string, unknown>} */
const results = {};
for (const [name, viewport, scale] of /** @type {const} */ ([
  ['phone-390x844@2', { width: 390, height: 844 }, 2],
  ['desktop-1440x900@1', { width: 1440, height: 900 }, 1],
])) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  const started = Date.now();
  await page.goto(`${url}?perf`);
  await page.waitForFunction(
    () => document.querySelector('.bx')?.getAttribute('data-state') === 'ready',
    null,
    { timeout: 120_000 },
  );
  const firstFrameMs = Date.now() - started;
  await page.waitForFunction(
    () => document.querySelector('.bx')?.getAttribute('data-deep') === 'ready',
    null,
    { timeout: 120_000 },
  );
  await page.waitForTimeout(1500);
  const measure = (/** @type {string} */ hash) =>
    page.evaluate(async (target) => {
      const perf = /** @type {any} */ (window).bxPerf;
      if (target) perf.selectMuscle(target);
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return perf.measure(150);
    }, hash);
  results[name] = {
    firstFrameMs,
    superficial: await measure(''),
    isolated: await measure('latissimus-dorsi'),
    webgl: await page.evaluate(() => {
      const ctx = document.createElement('canvas').getContext('webgl2');
      const info = ctx?.getExtension('WEBGL_debug_renderer_info');
      return info ? ctx?.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
    }),
  };
  await page.close();
}
console.log(JSON.stringify(results, null, 2));
await browser.close();
