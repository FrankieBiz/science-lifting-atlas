import type { Server } from 'node:http';
import { resolve } from 'node:path';

import { expect, test } from '@playwright/test';

import { serveStaticDirectory } from '../../scripts/portability/static-server.mjs';

/**
 * The GitHub Pages project URL serves the site under /science-lifting-atlas/.
 * The same dist/ (no host-specific build, ADR 0003) is mounted there by a
 * plain static server and the explorer is driven in a real browser: every
 * request, including the models the script fetches at run time, must stay
 * inside the mount and succeed.
 */
const MOUNT = '/science-lifting-atlas/';
let server: Server | undefined;
let origin = '';

test.beforeAll(async () => {
  server = await serveStaticDirectory(resolve('dist'), MOUNT);
  origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});

test.afterAll(async () => {
  await new Promise((done) => server?.close(done));
});

test('the explorer works from the project subpath with no failed requests', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const problems: string[] = [];
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.origin !== origin) return;
    if (!url.pathname.startsWith(MOUNT))
      problems.push(`outside mount: ${url.pathname}`);
    if (response.status() >= 400)
      problems.push(`${response.status()} ${url.pathname}`);
  });
  page.on('pageerror', (error) => problems.push(error.message));

  await page.goto(`${origin}${MOUNT}`);
  await page.getByRole('link', { name: /body/i }).first().click();
  await expect(page).toHaveURL(`${origin}${MOUNT}explore/`);
  const root = page.locator('.bx');
  await expect(root).toHaveAttribute('data-state', 'ready', {
    timeout: 60_000,
  });
  await expect(root).toHaveAttribute('data-deep', 'ready', {
    timeout: 60_000,
  });

  // Search, isolate, peel, credits.
  await page.keyboard.press('/');
  await page.keyboard.type('lats');
  await page.keyboard.press('Enter');
  await expect(page.locator('.bx-sheet h2')).toHaveText('Latissimus dorsi');
  const slider = page.getByRole('slider', { name: 'Layer' });
  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Skeleton');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /about this model/i }).click();
  const about = page.getByRole('dialog', { name: 'About this body' });
  await expect(about).toContainText('CC BY-SA 4.0');
  const licence = about.getByRole('link', { name: 'licence and notice' });
  const licenceUrl = new URL((await licence.getAttribute('href'))!, page.url());
  expect(licenceUrl.pathname).toBe(`${MOUNT}body-explorer/models/LICENSE.md`);
  expect((await page.request.get(licenceUrl.href)).status()).toBe(200);

  // The back link returns to the atlas home inside the mount.
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Back to the atlas' }).click();
  await expect(page).toHaveURL(`${origin}${MOUNT}`);
  expect(problems).toEqual([]);
});
