import { describe, expect, it } from 'vitest';
import { serverText } from './serverText';

const texts = {
  'Risk:AutoRenewalShortNotice': 'Bildirim süresi {noticeDays} gün; bu, {minDays} günden kısa.',
  'Warning:LowTextDensity': 'Az metin bulundu.',
};

describe('serverText', () => {
  it('fills in the placeholders', () => {
    expect(serverText('Risk:AutoRenewalShortNotice', texts, { noticeDays: '15', minDays: '30' })).toBe(
      'Bildirim süresi 15 gün; bu, 30 günden kısa.',
    );
  });

  it('leaves a placeholder without a value as it is', () => {
    expect(serverText('Risk:AutoRenewalShortNotice', texts, { noticeDays: '15' })).toBe(
      'Bildirim süresi 15 gün; bu, {minDays} günden kısa.',
    );
  });

  it('returns null for an unknown key or while the texts are loading', () => {
    expect(serverText('Risk:Unknown', texts)).toBeNull();
    expect(serverText('Warning:LowTextDensity', undefined)).toBeNull();
  });
});
