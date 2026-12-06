import { test, expect } from '../../fixtures';
import { env } from '../../utils/env';

// These tests must start logged out, so they ignore the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login @smoke', () => {
  test('valid user can sign in and sees their notes page', async ({ loginPage, notesPage, page }) => {
    await loginPage.open();
    await loginPage.login(env.user.email, env.user.password);
    await expect(page).toHaveURL(/\/notes$/);
    await expect(notesPage.heading).toBeVisible();
    await expect(notesPage.userEmail).toHaveText(env.user.email);
  });

  test('wrong password shows an error and stays on the login page', async ({ loginPage, page }) => {
    await loginPage.open();
    await loginPage.login(env.user.email, 'Wrong-password-123');
    await expect(loginPage.errorMessage).toHaveText('Incorrect email or password.');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('sign in button is disabled until both fields are filled', async ({ loginPage }) => {
    await loginPage.open();
    await expect(loginPage.signInButton).toBeDisabled();
    await loginPage.email.fill(env.user.email);
    await expect(loginPage.signInButton).toBeDisabled();
    await loginPage.password.fill('anything');
    await expect(loginPage.signInButton).toBeEnabled();
  });

  test('opening the notes page while logged out redirects to login', async ({ page, loginPage }) => {
    await page.goto('/notes');
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();
  });

  test('user can sign out', async ({ loginPage, notesPage, page }) => {
    await loginPage.open();
    await loginPage.login(env.user.email, env.user.password);
    await expect(notesPage.heading).toBeVisible();
    await notesPage.signOutButton.click();
    await expect(page).toHaveURL(/\/login$/);
    // Session is gone: going back to /notes is blocked.
    await page.goto('/notes');
    await expect(page).toHaveURL(/\/login$/);
  });
});
