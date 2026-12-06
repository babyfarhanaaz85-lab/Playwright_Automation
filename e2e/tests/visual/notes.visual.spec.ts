import { test, expect } from '../../fixtures';
import { sampleNotes } from '../../test-data/notes';

// Screenshots are compared with approved images stored next to this file.
// Create or refresh them with:  npx playwright test --grep @visual --update-snapshots
test.describe('Visual @visual', () => {
  test('notes page matches the approved screenshot', async ({ page, notesPage, mockNotesApi }) => {
    await mockNotesApi({ status: 200, body: sampleNotes }); // fixed data = stable screenshot
    await notesPage.open();
    await expect(page).toHaveScreenshot('notes-page.png', {
      fullPage: true,
      mask: [notesPage.userEmail],
    });
  });

  test('login page matches the approved screenshot', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in to Notes' })).toBeVisible();
    await expect(page).toHaveScreenshot('login-page.png');
    await context.close();
  });
});
