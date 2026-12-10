import { describe, expect, it } from 'vitest';
import { LiveEventKind } from '@/shared/domain/enums';
import { invalidationKeys } from './invalidation';

describe('invalidationKeys', () => {
  it('reloads everything a processed document changes', () => {
    const keys = invalidationKeys({ kind: LiveEventKind.DocumentProcessing });
    expect(keys).toContainEqual(['documents']);
    expect(keys).toContainEqual(['risks']);
    expect(keys).toContainEqual(['dashboard']);
    expect(keys).toContainEqual(['notifications']);
  });

  it('reloads only the conversations for an answer', () => {
    expect(invalidationKeys({ kind: LiveEventKind.AssistantAnswer })).toEqual([
      ['conversations'],
      ['notifications'],
    ]);
  });
});
