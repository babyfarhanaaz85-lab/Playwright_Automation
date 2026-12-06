import { env } from './env';

let cached: { token: string; expiresAt: number } | null = null;

/**
 * Gets a Cognito ID token for the test user without opening a browser.
 * Used by API tests and for creating test data quickly.
 */
export async function getIdToken(): Promise<string> {
  if (cached && Date.now() < cached.expiresAt - 60_000) return cached.token;

  const res = await fetch(env.cognitoEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
    },
    body: JSON.stringify({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: env.cognitoClientId,
      AuthParameters: { USERNAME: env.user.email, PASSWORD: env.user.password },
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.AuthenticationResult) {
    throw new Error(`Cognito login failed for test user: ${data.__type ?? res.status}`);
  }
  const { IdToken, ExpiresIn } = data.AuthenticationResult;
  cached = { token: IdToken, expiresAt: Date.now() + ExpiresIn * 1000 };
  return IdToken;
}
