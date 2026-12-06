import { test, expect } from '../../fixtures';
import { sampleNotes } from '../../test-data/notes';

// The API is replaced with fixed responses (page.route), so these tests check how the
// UI behaves in situations that are hard to create on a real backend.
test.describe('Notes – UI with mocked API', () => {
  test('shows an error message when the API fails', async ({ notesPage, mockNotesApi }) => {
    await mockNotesApi({ status: 500, body: { message: 'Internal server error' } });
    await notesPage.open();
    await expect(notesPage.errorAlert).toHaveText('Could not load your notes. Please try again.');
  });

  test('shows an empty state when the user has no notes', async ({ notesPage, mockNotesApi }) => {
    await mockNotesApi({ status: 200, body: [] });
    await notesPage.open();
    await expect(notesPage.emptyState).toHaveText('No notes yet. Add your first note.');
    await expect(notesPage.notesCount).toHaveText('0 notes');
  });

  test('shows every note returned by the API', async ({ notesPage, mockNotesApi }) => {
    await mockNotesApi({ status: 200, body: sampleNotes });
    await notesPage.open();
    await expect(notesPage.noteItems).toHaveCount(sampleNotes.length);
    await expect(notesPage.notesCount).toHaveText(`${sampleNotes.length} notes`);
  });

  test('expired session sends the user back to login', async ({ notesPage, mockNotesApi, page }) => {
    await mockNotesApi({ status: 401, body: { message: 'Unauthorized' } });
    await notesPage.goto('/notes');
    await expect(page).toHaveURL(/\/login$/);
  });
});
