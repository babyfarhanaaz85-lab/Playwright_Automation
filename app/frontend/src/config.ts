export type AppConfig = {
  region: string;
  userPoolClientId: string;
  apiUrl: string;
  /** Optional: override the Cognito endpoint (used with the local mock server). */
  cognitoEndpoint?: string;
};

let config: AppConfig | null = null;

/**
 * Settings are read at runtime from /config.json (written by Terraform into the S3 bucket),
 * so the same build works for dev and stage.
 */
export async function loadConfig(): Promise<AppConfig> {
  if (config) return config;
  const res = await fetch('/config.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not load /config.json');
  config = (await res.json()) as AppConfig;
  return config;
}

export function getConfig(): AppConfig {
  if (!config) throw new Error('Config not loaded yet');
  return config;
}
