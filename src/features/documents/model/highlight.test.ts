import { describe, expect, it } from 'vitest';
import { markQuote } from './highlight';

describe('markQuote', () => {
  it('marks the quote even when line breaks differ', () => {
    const parts = markQuote(
      'Madde 5.\nSözleşme   otomatik\nolarak yenilenir. Diğer.',
      'sözleşme otomatik olarak yenilenir.',
    );
    expect(parts).toEqual([
      { text: 'Madde 5.\n', marked: false },
      { text: 'Sözleşme   otomatik\nolarak yenilenir.', marked: true },
      { text: ' Diğer.', marked: false },
    ]);
  });

  it('leaves the text unmarked when the quote is missing or too short', () => {
    expect(markQuote('Metin', 'bulunmayan alıntı')).toEqual([{ text: 'Metin', marked: false }]);
    expect(markQuote('Metin', 'Me')).toEqual([{ text: 'Metin', marked: false }]);
    expect(markQuote('Metin', null)).toEqual([{ text: 'Metin', marked: false }]);
  });

  it('ignores a trailing ellipsis of a shortened quote', () => {
    expect(markQuote('Ödeme 90 gün içinde yapılır.', 'Ödeme 90 gün…')[0]).toEqual({
      text: 'Ödeme 90 gün',
      marked: true,
    });
  });
});
