import { getConfig } from './config';

const STORAGE_KEY = 'notes.auth';

type Session = { idToken: string; email: string; expiresAt: number };

/** Signs in with Amazon Cognito (USER_PASSWORD_AUTH) and stores the session in localStorage. */
export async function signIn(email: string, password: string): Promise<void> {
  const { region, userPoolClientId, cognitoEndpoint } = getConfig();
  const res = await fetch(cognitoEndpoint ?? `https://cognito-idp.${region}.amazonaws.com/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
    },
    body: JSON.stringify({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: userPoolClientId,
      AuthParameters: { USERNAME: email, PASSWORD: password },
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data?.__type?.includes('NotAuthorizedException') || data?.__type?.includes('UserNotFoundException')
        ? 'Incorrect email or password.'
        : 'Sign in failed. Please try again.',
    );
  }
  if (!data.AuthenticationResult) {
    throw new Error('This account needs extra setup before it can sign in.');
  }
  const { IdToken, ExpiresIn } = data.AuthenticationResult;
  const session: Session = { idToken: IdToken, email, expiresAt: Date.now() + ExpiresIn * 1000 };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as Session;
    if (Date.now() > session.expiresAt - 60_000) {
      signOut();
      return null;
    }
    return session;
  } catch {
    signOut();
    return null;
  }
}

export function signOut() {
  localStorage.removeItem(STORAGE_KEY);
}
