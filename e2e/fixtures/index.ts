import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { NotesPage } from '../pages/NotesPage';
import { NotesApi } from '../api/NotesApi';
import { env } from '../utils/env';

type Fixtures = {
  loginPage: LoginPage;
  notesPage: NotesPage;
  notesApi: NotesApi;
};

/**
 * Custom fixtures: tests ask for what they need (e.g. `notesPage`)
 * instead of creating page objects themselves.
 */
export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  notesPage: async ({ page }, use) => {
    await use(new NotesPage(page));
  },
  notesApi: async ({ request }, use) => {
    // TODO: once Cognito is set up, fetch a real ID token here.
    const token = process.env.API_TOKEN ?? '';
    await use(new NotesApi(request, env.apiUrl, token));
  },
});

export { expect } from '@playwright/test';
