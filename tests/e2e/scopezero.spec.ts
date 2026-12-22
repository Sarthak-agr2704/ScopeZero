import { expect, test } from '@playwright/test';

test.describe('ScopeZero End-to-End Flow', () => {
  test('landing preview highlights evidence and navigates to full workspace workflow', async ({ page }) => {
    await page.goto('/#/');
    await expect(
      page.getByRole('heading', { name: /clarity before creation/i })
    ).toBeVisible();

    // Experience Live Analysis launches real analysis inside Workspace
    await page.getByRole('button', { name: /experience live analysis/i }).click();
    await expect(page).toHaveURL(/#\/workspace/);
    await expect(page.getByText(/Project Readiness/i)).toBeVisible();
    await expect(page.getByText(/Evidence Lens/i)).toBeVisible();

    // Switch to Requirements and verify 3-panel explorer + inspector
    await page.getByRole('button', { name: /^requirements/i }).click();
    await expect(page.getByRole('heading', { name: /^requirements$/i })).toBeVisible();
    await page.locator('tbody tr').first().click();
    await expect(page.getByText(/Contextual Inspector/i)).toBeVisible();

    // Clarification Studio & live client message preview
    await page.getByRole('button', { name: /clarifications/i }).click();
    await expect(page.getByText(/Live Client Message Preview/i)).toBeVisible();

    // Mobile layout check (no horizontal overflow)
    await page.setViewportSize({ width: 390, height: 844 });
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test('methodology and privacy routes load directly on refresh', async ({ page }) => {
    await page.goto('/#/methodology');
    await expect(
      page.getByRole('heading', { name: /how scopezero analyses requirements/i })
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole('heading', { name: /how scopezero analyses requirements/i })
    ).toBeVisible();

    await page.goto('/#/privacy');
    await expect(
      page.getByRole('heading', { name: /privacy-first by architecture/i })
    ).toBeVisible();
  });
});
