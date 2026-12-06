import { expect, test } from '@playwright/test';

test('owner review shows drafted anatomy and the movement lens, marked as drafts', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/explore/?static#latissimus-dorsi');
  await expect(page.locator('.bx')).toHaveAttribute(
    'data-state',
    /ready|fallback/,
    { timeout: 60_000 },
  );
  const anatomy = page.locator('.bx-anatomy');
  await expect(anatomy).toBeVisible();
  await expect(anatomy).toContainText('Draft · not yet independently checked');
  await expect(anatomy).toContainText('Thoracodorsal nerve');
  await expect(
    anatomy.getByRole('link', { name: 'Gray 1918' }).first(),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Lifts' }).click();
  const lens = page.getByRole('dialog', { name: 'Movement lens' });
  await expect(lens).toBeVisible();
  await lens.getByRole('button', { name: 'Pull-up (overhand)' }).click();
  await expect(lens).toContainText('Prime movers');
  await lens.getByRole('button', { name: 'Biceps brachii' }).click();
  await expect(lens).toBeHidden();
  await expect(page.locator('.bx-sheet h2')).toHaveText('Biceps brachii');
});
