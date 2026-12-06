import 'dotenv/config';

/** Central place for all environment settings used by the tests. */
export const env = {
  testEnv: process.env.TEST_ENV ?? 'dev',
  baseUrl: process.env.BASE_URL ?? 'https://playwright.dev',
  apiUrl: process.env.API_URL ?? '',
  user: {
    email: process.env.TEST_USER_EMAIL ?? '',
    password: process.env.TEST_USER_PASSWORD ?? '',
  },
  appReady: process.env.APP_READY === 'true',
};

export const AUTH_FILE = 'playwright/.auth/user.json';
