import { test, expect } from '../../fixtures';
import { buildNote } from '../../test-data/notes';
import { env } from '../../utils/env';

test.describe('Notes – UI', () => {
  test.skip(!env.appReady, 'Notes app not deployed yet (set APP_READY=true)');

  test('user can create a note', async ({ notesPage }) => {
    const note = buildNote();
    await notesPage.open();
    await notesPage.createNote(note.title, note.body);
    await expect(notesPage.noteByTitle(note.title)).toContainText(note.body);
  });

  test('shows an error message when the API fails', async ({ page, notesPage }) => {
    // Network mocking: force the API to return 500.
    await page.route('**/notes', (route) =>
      route.fulfill({ status: 500, body: JSON.stringify({ message: 'Internal error' }) }),
    );
    await notesPage.open();
    await expect(page.getByRole('alert')).toBeVisible();
  });
});
