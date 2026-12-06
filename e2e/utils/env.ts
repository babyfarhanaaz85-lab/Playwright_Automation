import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy e2e/.env.example to e2e/.env and fill it in.`);
  }
  return value;
}

/**
 * Central place for all environment settings.
 * Values are read lazily so `npx playwright test --list` works without a .env file.
 */
export const env = {
  get testEnv() {
    return process.env.TEST_ENV ?? 'dev';
  },
  get baseUrl() {
    return required('BASE_URL');
  },
  get apiUrl() {
    return required('API_URL').replace(/\/$/, '');
  },
  get region() {
    return process.env.AWS_REGION ?? 'ap-south-1';
  },
  /** Cognito endpoint; set COGNITO_ENDPOINT only when using the local mock server. */
  get cognitoEndpoint() {
    return process.env.COGNITO_ENDPOINT ?? `https://cognito-idp.${this.region}.amazonaws.com/`;
  },
  get cognitoClientId() {
    return required('COGNITO_CLIENT_ID');
  },
  get user() {
    return { email: required('TEST_USER_EMAIL'), password: required('TEST_USER_PASSWORD') };
  },
};

export const AUTH_FILE = 'playwright/.auth/user.json';
