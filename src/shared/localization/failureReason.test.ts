import { describe, expect, it } from 'vitest';
import { failureReason } from './failureReason';

const texts = { 'Termorai:LocalAiService:003': 'Yerel AI modeli zaman aşımına uğradı.' };
const byCode = (code: string) => `Hata kodu: ${code}.`;

describe('failureReason', () => {
  it('uses the server text of a known code', () => {
    expect(failureReason('Termorai:LocalAiService:003', texts, byCode)).toBe(
      'Yerel AI modeli zaman aşımına uğradı.',
    );
  });

  it('falls back to the code while the texts are loading or when the code has no text', () => {
    expect(failureReason('Termorai:LocalAiService:003', undefined, byCode)).toBe(
      'Hata kodu: Termorai:LocalAiService:003.',
    );
    expect(failureReason('Termorai:Unknown:001', texts, byCode)).toBe('Hata kodu: Termorai:Unknown:001.');
  });

  it('says the code is unknown when there is none', () => {
    expect(failureReason(null, texts, byCode)).toBe('Hata kodu: –.');
  });
});
