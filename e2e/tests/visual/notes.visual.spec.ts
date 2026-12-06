import { test, expect } from '../../fixtures';
import { env } from '../../utils/env';

test.describe('Visual', () => {
  test.skip(!env.appReady, 'Notes app not deployed yet (set APP_READY=true)');

  test('notes page looks the same as the approved screenshot', async ({ page, notesPage }) => {
    await notesPage.open();
    await expect(page).toHaveScreenshot('notes-page.png', { fullPage: true });
  });
});
