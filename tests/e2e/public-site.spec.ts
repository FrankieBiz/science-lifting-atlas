import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';

import { crawlSite, expectNoFailures } from './support/crawl';

const PROTOTYPE_ONLY = [
  '/anatomy/',
  '/compare/',
  '/exercises/',
  '/exercises/barbell-flat-bench-press/',
  '/exercises/cable-fly-standing-bilateral-shoulder-height/',
  '/muscles/pectoralis-major/',
];

for (const [label, viewport] of [
  ['phone', { width: 390, height: 844 }],
  ['desktop', { width: 1440, height: 900 }],
] as const) {
  test(`every public page and link works at ${label} width`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const report = await crawlSite(page);

    expect(report.pages).toContain('/sources/');
    expect(report.pages).toContain('/methodology/');
    for (const route of PROTOTYPE_ONLY) {
      expect(report.pages).not.toContain(route);
    }
    await expectNoFailures(report);
  });
}

test('nested pages load their stylesheet', async ({ page }) => {
  await page.goto('/sources/source-pmid-10795675/');
  const background = await page
    .locator('.source-page-container')
    .evaluate((element) => getComputedStyle(element).display);
  expect(background).toBe('flex');
});

test('the normal build publishes no unpublished claim text', async () => {
  const claimDir = 'content/claims';
  const claims = await Promise.all(
    (await readdir(claimDir))
      .filter((name) => name.endsWith('.json'))
      .map(async (name) =>
        JSON.parse(await readFile(join(claimDir, name), 'utf8')),
      ),
  );
  const unpublished = claims.filter(
    (claim) => claim.publicationState !== 'published',
  );
  expect(unpublished.length).toBeGreaterThan(0);

  const htmlFiles = (await readdir('dist', { recursive: true }))
    .filter((name) => name.endsWith('.html'))
    .map((name) => join('dist', name));
  const html = (
    await Promise.all(htmlFiles.map((file) => readFile(file, 'utf8')))
  ).join('\n');

  for (const route of PROTOTYPE_ONLY) {
    expect(htmlFiles).not.toContain(join('dist', route, 'index.html'));
  }
  expect(html).not.toContain('class="claim-card');
  for (const claim of unpublished) {
    expect(html, claim.id).not.toContain(claim.plainLanguage);
    expect(html, claim.id).not.toContain(claim.statement);
  }
});

test('search finds sources and only links to pages that exist', async ({
  page,
}) => {
  await page.goto('/methodology/');
  await page.keyboard.press('/');
  const input = page.getByRole('searchbox', { name: 'Search the atlas' });
  await expect(input).toBeFocused();

  await input.fill('pectoralis');
  const results = page.locator('#search-results .search-item');
  await expect(results.first()).toBeVisible();
  const hrefs = await results.evaluateAll((links) =>
    links.map((link) => new URL((link as HTMLAnchorElement).href).pathname),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href).toMatch(/^\/sources\/source-/);

  // Arrow keys move through the results and back to the input.
  await page.keyboard.press('ArrowDown');
  await expect(results.first()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(input).toBeFocused();

  // Result rows are created at runtime and must still be styled.
  const display = await results
    .first()
    .evaluate((element) => getComputedStyle(element).display);
  expect(display).toBe('flex');

  await page.keyboard.press('Escape');
  await expect(page.locator('#search-dialog')).not.toBeVisible();
});

test('the phone menu opens, closes with Escape, and returns focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const drawer = page.locator('#mobile-nav-drawer');
  await expect(drawer.getByRole('link', { name: 'Sources' })).toBeVisible();
  // The drawer stacks below the header bar, not beside it.
  const drawerBox = await drawer.boundingBox();
  const toggleBox = await toggle.boundingBox();
  expect(drawerBox!.y).toBeGreaterThan(toggleBox!.y + toggleBox!.height);

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
});
