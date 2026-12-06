import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { expect, test, type Page } from '@playwright/test';

async function openExplorer(page: Page, hash = '') {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(`/explore/${hash}`);
  await expect(page.locator('.bx')).toHaveAttribute(
    'data-state',
    /ready|fallback/,
    {
      timeout: 60_000,
    },
  );
  return errors;
}

for (const [label, viewport] of [
  ['phone', { width: 390, height: 844 }],
  ['desktop', { width: 1440, height: 900 }],
] as const) {
  test(`body explorer works by keyboard at ${label} width`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const errors = await openExplorer(page);
    await expect(page.locator('.bx')).toHaveAttribute('data-state', 'ready');

    // Search by lifting vocabulary and isolate.
    await page.keyboard.press('/');
    const input = page.getByRole('combobox', { name: /muscle name/i });
    await expect(input).toBeFocused();
    await input.fill('rear delt');
    await page.keyboard.press('Enter');
    const sheet = page.locator('.bx-sheet');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('heading', { level: 2 })).toHaveText(
      'Deltoid',
    );
    await expect(sheet).toContainText('Rear delt');
    await expect(sheet).toContainText('TA2');
    await expect(page).toHaveURL(/#deltoid-spinal$/);

    // Part chips switch to the whole muscle.
    await sheet.getByRole('button', { name: 'Whole muscle' }).click();
    await expect(
      sheet.getByRole('button', { name: 'Whole muscle' }),
    ).toHaveAttribute('aria-pressed', 'true');

    // Layer slider: arrow keys move between stops and announce them.
    const slider = page.getByRole('slider', { name: 'Layer' });
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Deep muscles');
    await page.keyboard.press('End');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Skeleton');
    await page.keyboard.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Skin');

    // Escape clears the selection.
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('a deep link isolates a muscle and the credits name the licence', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = await openExplorer(page, '#latissimus-dorsi');
  await expect(page.locator('.bx-sheet h2')).toHaveText('Latissimus dorsi');
  await page.getByRole('button', { name: /about this model/i }).click();
  const about = page.getByRole('dialog', { name: 'About this body' });
  await expect(about).toContainText('Z-Anatomy');
  await expect(about).toContainText('CC BY-SA 4.0');
  await expect(about).toContainText('BodyParts3D');
  expect(errors).toEqual([]);
});

test('tapping the body selects the muscle under the pointer', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExplorer(page, '?static');
  await page.waitForTimeout(1500);
  const canvas = page.locator('.bx-canvas');
  const box = (await canvas.boundingBox())!;
  // Centre of the chest at the default desktop framing (figure sits right of
  // the headline).
  await page.mouse.click(box.x + box.width * 0.665, box.y + box.height * 0.34);
  await expect(page.locator('.bx-sheet')).toBeVisible();
  await expect(page.locator('.bx-sheet h2')).not.toHaveText('Muscle');
});

test('the public build ships no draft function text', async () => {
  const drafts = JSON.parse(
    await readFile('src/features/body-explorer/data/drafts.json', 'utf8'),
  ) as { entries: Record<string, { action?: string }> };
  // A few short draft sentences ("Extends the knee.") are word-for-word the
  // same as independently reviewed claims, which may ship. Only drafts that
  // are not contained in reviewed claim text must stay out of the build.
  const reviewed = await readFile(
    'src/features/body-explorer/data/evidence.generated.json',
    'utf8',
  );
  const phrases = Object.values(drafts.entries)
    .map((entry) => entry.action)
    .filter((text): text is string => Boolean(text))
    .filter((text) => !reviewed.includes(text));
  expect(phrases.length).toBeGreaterThan(50);
  const files = (await readdir('dist', { recursive: true })).filter((name) =>
    /\.(html|js|json)$/.test(name),
  );
  for (const file of files) {
    const text = await readFile(join('dist', file), 'utf8');
    for (const phrase of phrases) {
      expect(text.includes(phrase), `${file} contains draft text`).toBe(false);
    }
  }
});

test('phone sheet has detents and the view tools stay out of the way', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openExplorer(page, '?static#gluteus-maximus');
  const grabber = page.getByRole('button', { name: 'Show more details' });
  await expect(grabber).toHaveAttribute('aria-expanded', 'false');
  await grabber.click();
  await expect(
    page.getByRole('button', { name: 'Show fewer details' }),
  ).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.bx-sheet')).toBeHidden();

  const toggle = page.getByRole('button', { name: 'View', exact: true });
  await expect(page.getByRole('button', { name: 'Turn left' })).toBeHidden();
  await toggle.click();
  await page.getByRole('button', { name: 'Turn left' }).click();
  await expect(
    page.getByRole('button', { name: 'Reset view' }).first(),
  ).toBeVisible();
});

test('selecting a hidden muscle moves to a layer that shows it', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExplorer(page);
  const slider = page.getByRole('slider', { name: 'Layer' });
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Skin');
  await page.keyboard.press('/');
  await page.keyboard.type('pectoralis minor');
  await page.keyboard.press('Enter');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Superficial muscles');

  await slider.focus();
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Skeleton');
  await page.keyboard.press('/');
  await page.keyboard.type('multifidus');
  await page.keyboard.press('Enter');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Deep muscles');

  await page.getByRole('button', { name: /about this model/i }).click();
  const about = page.getByRole('dialog', { name: 'About this body' });
  await expect(about).toContainText('from Z-Anatomy — The libre');
  await expect(about).toContainText('licensed CC BY-SA 4.0');
  await expect(about).toContainText('from BodyParts3D');
});

test('the credits state the licences and link to the source', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openExplorer(page);
  await page.getByRole('button', { name: /about this model/i }).click();
  const about = page.getByRole('dialog', { name: 'About this body' });
  await expect(about).toContainText('GNU GPL version 3');
  await expect(about).toContainText('CC BY-SA 4.0');
  await expect(
    about.getByRole('link', { name: 'GitHub', exact: true }),
  ).toHaveAttribute(
    'href',
    'https://github.com/FrankieBiz/science-lifting-atlas',
  );
});

test('the public build ships only independently reviewed anatomy claims', async () => {
  const manifest = JSON.parse(
    await readFile('research/body-explorer/claims-manifest.json', 'utf8'),
  ) as { claims: Array<{ id: string; text: string }> };
  const payload = JSON.parse(
    await readFile(
      'src/features/body-explorer/data/evidence.generated.json',
      'utf8',
    ),
  ) as {
    draft: boolean;
    structures: Record<string, Record<string, { text: string }>>;
    lifts: Array<{ items: Array<{ text: string }> }>;
  };
  expect(payload.draft).toBe(false);
  const published = new Set([
    ...Object.values(payload.structures).flatMap((fields) =>
      Object.values(fields).map((fact) => fact.text),
    ),
    ...payload.lifts.flatMap((lift) => lift.items.map((item) => item.text)),
  ]);
  // Withheld claims long enough to be distinctive, and not identical to a
  // published sentence (e.g. "Tibial nerve." recurs across muscles).
  const withheld = manifest.claims
    .map((claim) => claim.text)
    .filter((text) => text.length > 40 && !published.has(text));
  const files = (await readdir('dist', { recursive: true })).filter((name) =>
    /\.(html|js|json)$/.test(name),
  );
  for (const file of files) {
    const text = await readFile(join('dist', file), 'utf8');
    for (const phrase of withheld) {
      expect(text.includes(phrase), `${file} contains unreviewed text`).toBe(
        false,
      );
    }
  }
});

test('sources and corrections are reachable from the credits and each card', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openExplorer(page, '#latissimus-dorsi');
  const report = page.getByRole('link', {
    name: 'Report an error in this card',
  });
  await expect(report).toHaveAttribute(
    'href',
    /github\.com\/FrankieBiz\/science-lifting-atlas\/issues\/new\?.*latissimus-dorsi/,
  );
  await page.getByRole('button', { name: /about this model/i }).click();
  const about = page.getByRole('dialog', { name: 'About this body' });
  await expect(
    about.getByRole('heading', { name: 'Sources and corrections' }),
  ).toBeVisible();
  await expect(
    about.getByRole('link', { name: 'open an issue on GitHub' }),
  ).toHaveAttribute(
    'href',
    'https://github.com/FrankieBiz/science-lifting-atlas/issues/new',
  );
  await expect(about).toContainText('This is not peer review.');
});

test('the guided tour runs from the keyboard and a presentation remote', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1920, height: 1080 });
  const errors = await openExplorer(page);
  await page.getByRole('button', { name: 'Guided tour' }).click();
  const tour = page.getByRole('region', { name: /superficial muscles/i });
  await expect(page.locator('.bx')).toHaveAttribute('data-tour', 'on');
  await expect(page.locator('.bx-tour__count')).toHaveText('01 / 10');
  await expect(tour).toBeVisible();
  // Chrome steps aside: no hidden control stays in the tab order.
  await expect(page.locator('.bx-topbar')).toHaveJSProperty('inert', true);
  await expect(page.locator('.bx-layers')).toHaveJSProperty('inert', true);

  // Remotes send Page Down / Page Up; keyboards use arrows and space.
  await page.keyboard.press('PageDown');
  await expect(page.locator('.bx-tour__count')).toHaveText('02 / 10');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.bx-tour__title')).toHaveText('Rotator cuff');
  await expect(page.locator('.bx-tour__names')).toContainText('Supraspinatus');
  await expect(page).toHaveURL(/[?&]tour=3/);
  await page.keyboard.press('PageUp');
  await expect(page.locator('.bx-tour__count')).toHaveText('02 / 10');
  await page.keyboard.press('End');
  await expect(page.locator('.bx-tour__title')).toHaveText('Skeleton');
  // Tour captions never show evidence-status filler.
  await expect(page.locator('.bx-tour')).not.toContainText(/evidence review/i);

  // B blanks the screen for a pause; any step key brings it back.
  await page.keyboard.press('b');
  await expect(page.locator('.bx')).toHaveAttribute('data-blackout', 'true');
  await page.keyboard.press('Home');
  await expect(page.locator('.bx')).toHaveAttribute('data-blackout', 'false');
  await expect(page.locator('.bx-tour__count')).toHaveText('01 / 10');

  await page.keyboard.press('Escape');
  await expect(page.locator('.bx')).toHaveAttribute('data-tour', 'off');
  await expect(page.locator('.bx-tour')).toBeHidden();
  await expect(page).not.toHaveURL(/tour=/);
  expect(errors).toEqual([]);
});

test('a tour link resumes at its step on a phone', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openExplorer(page, '?tour=7');
  await expect(page.locator('.bx-tour__count')).toHaveText('07 / 10');
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.locator('.bx-tour__count')).toHaveText('08 / 10');
  await page.getByRole('button', { name: 'End tour' }).click();
  await expect(page.locator('.bx-tour')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the intro peels skin to muscle once, and any input skips it', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExplorer(page);
  await expect(page.locator('.bx')).toHaveAttribute(
    'data-intro',
    /playing|done/,
  );
  await page.keyboard.press('Shift');
  await expect(page.locator('.bx')).toHaveAttribute('data-intro', 'done');
  const slider = page.getByRole('slider', { name: 'Layer' });
  await expect(slider).toHaveAttribute('aria-valuetext', 'Superficial muscles');
  // Once per session: a reload goes straight to the muscles.
  await page.reload();
  await expect(page.locator('.bx')).toHaveAttribute('data-state', 'ready', {
    timeout: 60_000,
  });
  await expect(page.locator('.bx')).not.toHaveAttribute('data-intro', /.+/);
});

test('reduced motion never plays the intro', async ({ browser }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await openExplorer(page);
  await expect(page.locator('.bx')).not.toHaveAttribute('data-intro', /.+/);
  await context.close();
});

test('the desktop quick-start chips take a pointer click', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openExplorer(page, '?static');
  await page.getByRole('button', { name: 'Chest', exact: true }).click();
  await expect(page.locator('.bx-sheet h2')).toHaveText('Pectoralis major');
});
