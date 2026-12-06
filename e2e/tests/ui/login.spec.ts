import { test, expect } from '../../fixtures';
import { env } from '../../utils/env';

// Login tests must start logged out, so they ignore the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.skip(!env.appReady, 'Notes app not deployed yet (set APP_READY=true)');

  test('shows an error for a wrong password', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(env.user.email, 'wrong-password');
    await expect(loginPage.errorMessage).toBeVisible();
  });
});
