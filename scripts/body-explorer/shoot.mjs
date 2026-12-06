#!/usr/bin/env node
// Capture screenshots of a running page in headless Chromium.
//
//   node scripts/body-explorer/shoot.mjs <outDir> <name>=<url>@<width>x<height> ...
//
// Uses hardware GL when the host exposes it and falls back to SwiftShader
// (set SHOOT_GL=swiftshader to force software rendering). Waits for
// `document.body.dataset.ready === "true"` before each capture.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [outDir, ...shots] = process.argv.slice(2);
if (!outDir || shots.length === 0) {
  console.error('usage: shoot.mjs <outDir> name=url@WxH ...');
  process.exit(2);
}
await mkdir(outDir, { recursive: true });

const gl = process.env.SHOOT_GL ?? 'hardware';
const args =
  gl === 'swiftshader'
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'];

const browser = await chromium.launch({ args });
for (const spec of shots) {
  const match = /^([^=]+)=(.+)@(\d+)x(\d+)(?:@(\d(?:\.\d+)?))?$/.exec(spec);
  if (!match) throw new Error(`bad shot spec: ${spec}`);
  const [, name = 'shot', url = '', width, height, scale] = match;
  const context = await browser.newContext({
    viewport: { width: Number(width), height: Number(height) },
    deviceScaleFactor: Number(scale ?? 1),
    reducedMotion: process.env.SHOOT_REDUCED_MOTION
      ? 'reduce'
      : 'no-preference',
  });
  const page = await context.newPage();
  /** @type {string[]} */
  const logs = [];
  page.on('console', (message) =>
    logs.push(`${message.type()}: ${message.text()}`),
  );
  page.on('pageerror', (error) => logs.push(`pageerror: ${error.message}`));
  await page.goto(url);
  await page.waitForFunction(
    () =>
      document.body.dataset.ready === 'true' ||
      document.querySelector('.bx')?.getAttribute('data-state') === 'ready',
    null,
    { timeout: 120_000 },
  );
  if (process.env.SHOOT_EVAL) {
    await page.evaluate(process.env.SHOOT_EVAL);
  }
  await page.waitForTimeout(Number(process.env.SHOOT_SETTLE_MS ?? 400));
  const file = join(outDir, `${name}.png`);
  await page.screenshot({ path: file });
  console.log(`${file}${logs.length ? `\n  ${logs.join('\n  ')}` : ''}`);
  await context.close();
}
await browser.close();
