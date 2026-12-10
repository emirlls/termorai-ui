/** localStorage access that never throws (private mode, blocked storage). */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable: the value only lives for this page load.
    }
  },
  remove(key: string) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

export const storageKeys = {
  session: 'termorai.session',
  language: 'termorai.lang',
  theme: 'termorai.theme',
  staleBuildReload: 'termorai.staleBuildReload',
  workspace: 'termorai.workspace',
} as const;
