import { test as setup, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { env, AUTH_FILE } from '../utils/env';

setup('log in once and save the session', async ({ page }) => {
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });

  if (!env.appReady) {
    // App not deployed yet: save an empty session so the other projects can still run.
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ cookies: [], origins: [] }));
    return;
  }

  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(env.user.email, env.user.password);
  await expect(page).toHaveURL(/notes/);
  await page.context().storageState({ path: AUTH_FILE });
});
