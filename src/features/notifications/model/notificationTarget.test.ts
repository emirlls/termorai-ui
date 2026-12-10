import { describe, expect, it } from 'vitest';
import { LiveEventKind } from '@/shared/domain/enums';
import { notificationTarget } from './notificationTarget';

describe('notificationTarget', () => {
  it('opens the processed document in its workspace', () => {
    expect(
      notificationTarget({ kind: LiveEventKind.DocumentProcessing, subjectId: 'd1', tenantId: 'w1' }),
    ).toEqual({ path: '/documents/d1', tenantId: 'w1' });
  });

  it('opens the conversation of an answer', () => {
    expect(
      notificationTarget({ kind: LiveEventKind.AssistantAnswer, subjectId: 'c1', tenantId: 'w1' }),
    ).toEqual({
      path: '/assistant/c1',
      tenantId: 'w1',
    });
  });
});
