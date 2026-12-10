/**
 * The reason a background job failed, in words: the server's text for its failure code, or the code itself while
 * the texts are loading or when the code has none.
 */
export const failureReason = (
  code: string | null | undefined,
  texts: Readonly<Record<string, string>> | undefined,
  byCode: (code: string) => string,
) => (code && texts?.[code]) || byCode(code || '–');
