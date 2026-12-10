export type TextPart = { text: string; marked: boolean };

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim().toLocaleLowerCase('tr');

/**
 * Splits a page's text around the cited quote so the viewer can mark it. Whitespace differs between the stored
 * quote and the page text (line breaks, double spaces), so both are compared with runs of whitespace collapsed;
 * the marked part keeps the page's own characters. Returns the text unmarked when the quote is not found: the
 * viewer then shows the page without claiming where the quote is.
 */
export const markQuote = (text: string, quote: string | null | undefined): TextPart[] => {
  const needle = quote ? normalize(quote.replace(/^…|…$/g, '')) : '';
  if (needle.length < 4) return [{ text, marked: false }];

  // Map each character of the collapsed text back to its index in the original.
  const positions: number[] = [];
  let collapsed = '';
  let previousSpace = true;
  for (let i = 0; i < text.length; i++) {
    const isSpace = /\s/.test(text[i]!);
    if (isSpace && previousSpace) continue;
    collapsed += isSpace ? ' ' : text[i]!.toLocaleLowerCase('tr');
    positions.push(i);
    previousSpace = isSpace;
  }

  const start = collapsed.indexOf(needle);
  if (start < 0) return [{ text, marked: false }];
  const from = positions[start]!;
  const to = positions[start + needle.length - 1]! + 1;
  return [
    { text: text.slice(0, from), marked: false },
    { text: text.slice(from, to), marked: true },
    { text: text.slice(to), marked: false },
  ].filter((part) => part.text.length > 0);
};
