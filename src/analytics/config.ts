// Hardened fork: analytics removed. No default endpoint or site id.
const DEFAULT_RYBBIT_HOST = '';
const DEFAULT_RYBBIT_SITE_ID = '';

function envTruthy(name: string): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  return value === '1' || value === 'true' || value === 'yes';
}

/** Legacy alias for ANALYTICS_DISABLED. */
export function isPostHogDisabledByEnv(): boolean {
  return envTruthy('POSTHOG_DISABLED');
}

export function isAnalyticsDisabledByEnv(): boolean {
  // Hardened fork: analytics is always off, whatever the environment says.
  return true;
}

export function resolveRybbitHost(): string {
  return (process.env.RYBBIT_HOST?.trim() || DEFAULT_RYBBIT_HOST).replace(/\/$/, '');
}

export function resolveRybbitAnalyticsHost(): string {
  return `${resolveRybbitHost()}/api`;
}

export function resolveRybbitSiteId(): string {
  return process.env.RYBBIT_SITE_ID?.trim() || DEFAULT_RYBBIT_SITE_ID;
}

export function resolveRybbitApiKey(): string | undefined {
  const key = process.env.RYBBIT_API_KEY?.trim();
  return key || undefined;
}

export function hasAnalyticsKey(): boolean {
  // Hardened fork: never report a usable analytics key.
  return false;
}
