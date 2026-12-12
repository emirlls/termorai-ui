export const paths = {
  home: '/',
  /** Public introduction: what Termorai is, its screens and a short guide. Guests land here from "/". */
  welcome: '/welcome',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  confirmEmail: '/confirm-email',
  account: '/account',
  acceptInvitation: '/join',
  documents: '/documents',
  /** A document; `tab` opens one of its sections, `page` the cited page of the viewer. */
  document: (id: string, tab?: DocumentTab, page?: number | null) => {
    const query = new URLSearchParams();
    if (tab && tab !== 'overview') query.set('tab', tab);
    if (page != null) query.set('page', String(page));
    const search = query.toString();
    return `/documents/${id}${search ? `?${search}` : ''}`;
  },
  collections: '/collections',
  collection: (id: string) => `/collections/${id}`,
  search: '/search',
  assistant: '/assistant',
  conversation: (id: string) => `/assistant/${id}`,
  findings: '/findings',
  obligations: '/obligations',
  suggestions: '/obligations/suggestions',
  /** Obligations whose contract fields changed and wait for a decision. */
  obligationChanges: '/obligations?filter=changes',
  reviews: '/reviews',
  review: (id: string) => `/reviews/${id}`,
  rules: '/rules',
  members: '/members',
  settings: '/settings',
  audit: '/audit',
  administration: '/administration',
  platform: '/platform',
  platformUsers: '/platform/users',
  platformAudit: '/platform/audit',
} as const;

/** The sections of a document page. */
export const documentTabs = [
  'overview',
  'fields',
  'obligations',
  'risks',
  'viewer',
  'compare',
  'reviews',
] as const;
export type DocumentTab = (typeof documentTabs)[number];

/** Builds /login?returnUrl=… so the user comes back to where they were. */
export const loginWithReturn = (returnUrl: string, page: 'login' | 'register' = 'login') =>
  `${page === 'login' ? paths.login : paths.register}?returnUrl=${encodeURIComponent(returnUrl)}`;

/**
 * Only same-app relative paths are accepted as return targets. Browsers read "/\" like "//" (protocol-relative)
 * and drop tabs/newlines from URLs ("/\t/x" becomes "//x"), so both are rejected after the leading "/".
 */
export const safeReturnUrl = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) && !/[\t\n\r]/.test(value) ? value : paths.home;
