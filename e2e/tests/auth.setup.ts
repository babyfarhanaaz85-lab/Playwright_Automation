import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { env, AUTH_FILE } from '../utils/env';

setup('log in once and save the session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(env.user.email, env.user.password);
  await expect(page).toHaveURL(/\/notes$/);
  await expect(page.getByRole('heading', { name: 'My Notes' })).toBeVisible();
  await page.context().storageState({ path: AUTH_FILE });
});
