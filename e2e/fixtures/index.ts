import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { NotesPage } from '../pages/NotesPage';
import { NotesApi, Note } from '../api/NotesApi';
import { buildNote, TEST_PREFIX, uniqueId } from '../test-data/notes';
import { getIdToken } from '../utils/cognito';
import { env } from '../utils/env';

type Fixtures = {
  loginPage: LoginPage;
  notesPage: NotesPage;
  /** API client signed in as the test user. */
  notesApi: NotesApi;
  /** API client with no token, for security tests. */
  anonymousApi: NotesApi;
  /** A unique title prefix for this test; notes with it are deleted after the test. */
  testPrefix: string;
  /** A note created through the API before the test (deleted afterwards). */
  existingNote: Note;
  /** Routes the Notes API to fixed data, for screenshot and error tests. */
  mockNotesApi: (handler: { status: number; body?: unknown }) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  notesPage: async ({ page }, use) => {
    await use(new NotesPage(page));
  },

  notesApi: async ({ request }, use) => {
    await use(new NotesApi(request, env.apiUrl, await getIdToken()));
  },

  anonymousApi: async ({ request }, use) => {
    await use(new NotesApi(request, env.apiUrl, null));
  },

  testPrefix: async ({ notesApi }, use) => {
    const prefix = `${TEST_PREFIX} ${uniqueId()}`;
    await use(prefix);
    await notesApi.deleteByTitlePrefix(prefix); // cleanup, even if the test failed
  },

  existingNote: async ({ notesApi }, use) => {
    const data = buildNote('Existing');
    const note = await notesApi.createNote(data.title, data.body);
    await use(note);
    await notesApi.delete(note.id);
  },

  mockNotesApi: async ({ page }, use) => {
    await use(async ({ status, body }) => {
      await page.route(`${env.apiUrl}/notes`, (route) => {
        if (route.request().method() === 'OPTIONS') return route.continue();
        return route.fulfill({
          status,
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(body ?? {}),
        });
      });
    });
  },
});

export { expect } from '@playwright/test';
