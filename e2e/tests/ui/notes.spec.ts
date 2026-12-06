import { test, expect } from '../../fixtures';

test.describe('Notes – UI', () => {
  test('user can create a note @smoke', async ({ notesPage, testPrefix }) => {
    const title = `${testPrefix} Shopping`;
    await notesPage.open();
    await notesPage.createNote(title, 'Buy milk and eggs');
    await expect(notesPage.noteByTitle(title)).toContainText('Buy milk and eggs');
  });

  test('new note is still there after reloading the page', async ({ notesPage, page, testPrefix }) => {
    const title = `${testPrefix} Persisted`;
    await notesPage.open();
    await notesPage.createNote(title, 'Saved in DynamoDB');
    await page.reload();
    await expect(notesPage.noteByTitle(title)).toBeVisible();
  });

  test('user can edit a note', async ({ notesPage, testPrefix }) => {
    const title = `${testPrefix} Draft`;
    const newTitle = `${testPrefix} Final`;
    await notesPage.open();
    await notesPage.createNote(title, 'first version');
    await notesPage.editNote(title, newTitle, 'second version');
    await expect(notesPage.noteByTitle(newTitle)).toContainText('second version');
    await expect(notesPage.noteByTitle(title)).toHaveCount(0);
  });

  test('user can delete a note created through the API', async ({ notesPage, existingNote }) => {
    // Test data is created through the API (fast and reliable), then checked in the UI.
    await notesPage.open();
    await expect(notesPage.noteByTitle(existingNote.title)).toBeVisible();
    await notesPage.deleteNote(existingNote.title);
  });

  test('search shows only matching notes', async ({ notesPage, notesApi, testPrefix }) => {
    await notesApi.createNote(`${testPrefix} Apple pie`, 'recipe');
    await notesApi.createNote(`${testPrefix} Banana bread`, 'recipe');
    await notesPage.open();
    await notesPage.search(`${testPrefix} Apple`);
    await expect(notesPage.noteItems).toHaveCount(1);
    await expect(notesPage.noteByTitle(`${testPrefix} Apple pie`)).toBeVisible();
    await notesPage.search(`${testPrefix} nothing-matches`);
    await expect(notesPage.emptyState).toHaveText('No notes match your search.');
  });

  test('title is required', async ({ notesPage }) => {
    await notesPage.open();
    await notesPage.addNoteButton.click();
    await notesPage.bodyInput.fill('Body without a title');
    await notesPage.saveButton.click();
    await expect(notesPage.formError).toHaveText('Title is required.');
  });

  test('cancel closes the form without saving', async ({ notesPage, testPrefix }) => {
    const title = `${testPrefix} Never saved`;
    await notesPage.open();
    await notesPage.addNoteButton.click();
    await notesPage.titleInput.fill(title);
    await notesPage.cancelButton.click();
    await expect(notesPage.titleInput).toBeHidden();
    await expect(notesPage.noteByTitle(title)).toHaveCount(0);
  });
});
