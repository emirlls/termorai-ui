import { describe, expect, it } from 'vitest';
import { ChangeType } from '@/shared/domain/enums';
import { changeTone, defaultPair, unreviewedCount } from './comparison';

describe('comparison model', () => {
  it('compares the previous version with the newest by default', () => {
    expect(defaultPair(['v3', 'v2', 'v1'])).toEqual({ baseVersionId: 'v2', targetVersionId: 'v3' });
    expect(defaultPair(['v1'])).toBeNull();
  });

  it('colours changes by kind', () => {
    expect(changeTone(ChangeType.Removed)).toBe('danger');
    expect(changeTone(ChangeType.Unchanged)).toBe('neutral');
  });

  it('counts changes that still need a reviewer', () => {
    expect(
      unreviewedCount([
        { changeType: ChangeType.Modified, isReviewed: false },
        { changeType: ChangeType.Added, isReviewed: true },
        { changeType: ChangeType.Unchanged, isReviewed: false },
      ]),
    ).toBe(1);
  });
});
