/** Case- and accent-insensitive in Turkish and English: "İ", "I", "ı" and "i" all become "i", "Ş" becomes "s". */
export const foldText = (text: string) =>
  text.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

/** Whether every word typed appears somewhere in the given texts. An empty query matches everything. */
export const matchesQuery = (query: string, ...texts: (string | null | undefined)[]) => {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = foldText(texts.filter(Boolean).join(' '));
  return words.every((word) => haystack.includes(word));
};
