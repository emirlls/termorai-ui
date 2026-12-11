/** The welcome page's sections, in page order; each id is both the anchor and its nav label key. */
export const welcomeSections = ['journey', 'features', 'trust', 'guide'] as const;
export type WelcomeSection = (typeof welcomeSections)[number];

/** The steps every contract goes through, in order. */
export const journeySteps = ['upload', 'extract', 'flag', 'review', 'track'] as const;

/** The screens the showcase can show, with their screenshot under /public/welcome. */
export const showcaseScreens = [
  { id: 'fields', image: '/welcome/fields.webp' },
  { id: 'findings', image: '/welcome/findings.webp' },
  { id: 'obligations', image: '/welcome/obligations.webp' },
  { id: 'assistant', image: '/welcome/assistant.webp' },
] as const;
export type ShowcaseScreen = (typeof showcaseScreens)[number]['id'];

/** What a reader can rely on. Not a sequence, so it is not numbered. */
export const trustPoints = ['local', 'human', 'cited', 'audit'] as const;

/** The quick guide, in the order a new member does it. */
export const guideSteps = ['join', 'upload', 'confirm', 'findings', 'obligations', 'ask'] as const;
