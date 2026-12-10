const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

/** Only `vite` dev falls back to the local API; production builds must set it (enforced in vite.config.ts). */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:5080' : '');

export const env = {
  apiBaseUrl: trimTrailingSlash(apiBaseUrl),
  oauth: {
    clientId: import.meta.env.VITE_OAUTH_CLIENT_ID || 'Termorai_App',
    scope: import.meta.env.VITE_OAUTH_SCOPE || 'Termorai offline_access',
  },
  /** Sent on registration so the account module knows the client. */
  appName: 'Termorai',
} as const;
