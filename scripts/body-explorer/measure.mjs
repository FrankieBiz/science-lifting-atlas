#!/usr/bin/env node
// Headless frame-time proxy for the explorer (not a phone measurement).
//
//   node scripts/body-explorer/measure.mjs <explore-url> [hardware|uncapped|swiftshader] [default|projector]
//
// `projector` measures 1920×1080 and the two ways a 4K display is driven
// (1920×1080 at 2× and 3840×2160 at 1×).
import { chromium } from '@playwright/test';

const [url, gl = 'hardware', set = 'default'] = process.argv.slice(2);
if (!url) {
  console.error('usage: measure.mjs <explore-url> [hardware|swiftshader]');
  process.exit(2);
}
// `uncapped` disables vsync so the frame interval shows real GPU+CPU cost.
const args =
  gl === 'swiftshader'
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : [
        '--use-angle=gl',
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        ...(gl === 'uncapped'
          ? ['--disable-gpu-vsync', '--disable-frame-rate-limit']
          : []),
      ];
const browser = await chromium.launch({ args });
/** @type {Record<string, unknown>} */
const results = {};
const VIEWPORTS = {
  default: [
    ['phone-390x844@2', { width: 390, height: 844 }, 2],
    ['desktop-1440x900@1', { width: 1440, height: 900 }, 1],
  ],
  projector: [
    ['1080p-1920x1080@1', { width: 1920, height: 1080 }, 1],
    ['4k-1920x1080@2', { width: 1920, height: 1080 }, 2],
    ['4k-3840x2160@1', { width: 3840, height: 2160 }, 1],
  ],
};
for (const [
  name,
  viewport,
  scale,
] of /** @type {Array<[string, {width: number, height: number}, number]>} */ (
  VIEWPORTS[/** @type {'default' | 'projector'} */ (set)]
)) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  const started = Date.now();
  await page.goto(`${url}?perf&static`);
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
  // The loop lives here (not in the page) so older builds measure identically.
  const measure = (/** @type {string} */ hash) =>
    page.evaluate(async (target) => {
      const perf = /** @type {any} */ (window).bxPerf;
      if (target) perf.selectMuscle(target);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const stage = perf.stage;
      const gl = stage.renderer.getContext();
      const pixel = new Uint8Array(4);
      /** @type {number[]} */
      const cpu = [];
      /** @type {number[]} */
      const interval = [];
      stage.frameListener = (/** @type {number} */ ms) => {
        cpu.push(ms);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      };
      let last = performance.now();
      for (let i = 0; i < 150; i += 1) {
        void stage.controls.rotate((Math.PI * 2) / 150, 0, false);
        stage.invalidate();
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const now = performance.now();
        interval.push(now - last);
        last = now;
      }
      stage.frameListener = null;
      const stat = (/** @type {number[]} */ values) => {
        const sorted = [...values].sort((a, b) => a - b);
        return {
          median: sorted[Math.floor(sorted.length / 2)],
          p95: sorted[Math.floor(sorted.length * 0.95)],
        };
      };
      return {
        cpuRenderMs: stat(cpu),
        frameIntervalMs: stat(interval.slice(5)),
        drawCalls: stage.renderer.info.render.calls,
        triangles: stage.renderer.info.render.triangles,
      };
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
