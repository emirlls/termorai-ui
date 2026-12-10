/**
 * A text of the API's localization resource with its `{name}` placeholders filled in, e.g. the risk message
 * `Risk:AutoRenewalShortNotice` with `{ noticeDays: '15', minDays: '30' }`. Returns null when the resource has no
 * such text (or is still loading), so the caller can fall back to its own wording.
 */
export const serverText = (
  key: string,
  texts: Readonly<Record<string, string>> | undefined,
  args: Readonly<Record<string, string>> = {},
): string | null => {
  const template = texts?.[key];
  if (!template) return null;
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => args[name] ?? placeholder);
};
