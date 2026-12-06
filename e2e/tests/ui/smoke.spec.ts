import { test, expect } from '@playwright/test';

// Runs against the public Playwright site until the Notes app is deployed,
// so the pipeline can be tested from day one.
test.describe('Smoke @smoke', () => {
  test('home page loads and has the right title', async ({ page }) => {
    await page.goto('https://playwright.dev/');
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('Get started link opens the installation page', async ({ page }) => {
    await page.goto('https://playwright.dev/');
    await page.getByRole('link', { name: 'Get started' }).click();
    await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
  });
});
