import { expect, test } from '@playwright/test';

test.describe('Interactive Atlas Journey', () => {
  test('navigates through the clinical atlas and interacts with key workbench features', async ({
    page,
  }) => {
    // 1. Visit Homepage
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Science-Based Lifting Atlas' }),
    ).toBeVisible();

    // Verify key metrics exist
    await expect(page.getByText('Verified Claims')).toBeVisible();
    await expect(
      page.getByText('Peer-Reviewed Sources', { exact: true }),
    ).toBeVisible();

    // 2. Test Global Search Modal (Cmd+K)
    const searchTrigger = page.locator('button[data-open-search]').first();
    await expect(searchTrigger).toBeVisible();
    await searchTrigger.click();

    const searchDialog = page.locator('#search-dialog');
    await expect(searchDialog).toBeVisible();

    const searchInput = page.locator('#search-input');
    await expect(searchInput).toBeFocused();

    // Type search query
    await searchInput.fill('bench press');
    // Results should populate from public/data/evidence-graph.v1.json
    const resultItems = page.locator('.search-item');
    await expect(resultItems.first()).toBeVisible({ timeout: 5000 });

    // Press Escape to close search modal
    await page.keyboard.press('Escape');
    await expect(searchDialog).not.toBeVisible();

    // 3. Navigate to Anatomy Explorer
    await page.goto('/anatomy/');
    await expect(
      page.getByRole('heading', { name: 'Anatomy Explorer', exact: true }),
    ).toBeVisible();

    // Verify 2D SVG anatomical plate is rendered
    const svgPlate = page.locator('#torso-plate-svg');
    await expect(svgPlate).toBeVisible();

    // Test Layer Filtering: click "Muscle Heads" filter
    const muscleFilterBtn = page.locator('button[data-layer-filter="muscle"]');
    await muscleFilterBtn.click();
    await expect(page.locator('#layer-muscle')).toBeVisible();

    // Test anatomical click and reactive inspector
    const sternocostalPart = page.locator('#part-pec-sternocostal');
    await sternocostalPart.click();
    await expect(page.locator('#inspector-title')).toContainText(
      'Sternocostal Head',
    );

    // Test 2D / 3D Switch
    const btn3d = page.locator('#btn-mode-3d');
    await btn3d.click();
    await expect(page.locator('#view-3d-container')).toBeVisible();

    // Switch back to 2D
    const btn2d = page.locator('#btn-mode-2d');
    await btn2d.click();
    await expect(page.locator('#view-2d-container')).toBeVisible();

    // 4. Test Exercise Comparison Tool
    await page.goto('/compare/');
    await expect(
      page.getByRole('heading', { name: 'Exercise Comparison Engine' }),
    ).toBeVisible();

    // Click on "Regional Pectoral & Synergist Activation" tab
    const emgTab = page.locator('button[data-tab-target="activation-bias"]');
    await emgTab.click();
    await expect(emgTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-activation-bias')).toBeVisible();

    // 5. Test Muscle Page and Claim Card Interactions
    await page.goto('/muscles/pectoralis-major/');
    await expect(
      page.getByRole('heading', { name: 'Pectoralis Major', exact: true }),
    ).toBeVisible();

    // Test scientific formulation toggle on a claim card
    const firstClaimCard = page.locator('.claim-card').first();
    await expect(firstClaimCard).toBeVisible();

    const toggleBtn = firstClaimCard.locator('[data-toggle-wording]');
    const plainText = firstClaimCard.locator('[data-plain]');
    const formalText = firstClaimCard.locator('[data-formal]');

    await expect(plainText).toBeVisible();
    await expect(formalText).not.toBeVisible();

    await toggleBtn.click();
    await expect(formalText).toBeVisible();
    await expect(plainText).not.toBeVisible();

    // 6. Test Bibliography and Study Detail Page
    await page.goto('/sources/');
    await expect(
      page.getByRole('heading', { name: 'Peer-Reviewed Bibliography' }),
    ).toBeVisible();
    const sourceCard = page.locator('.source-card').first();
    await expect(sourceCard).toBeVisible();

    // Filter bibliography by search
    const biblioSearch = page.locator('#source-search-input');
    await biblioSearch.fill('Saeterbakken');
    await expect(
      page.locator('.source-card').filter({ hasText: 'Saeterbakken' }).first(),
    ).toBeVisible();
    await expect(
      page.locator('[data-source-id="source-bookshelf-nbk556059"]'),
    ).toBeHidden();
  });
});
