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

  it('opens the obligations of the document of a reminder', () => {
    expect(
      notificationTarget({ kind: LiveEventKind.ObligationOverdue, subjectId: 'd1', tenantId: 'w1' }),
    ).toEqual({ path: '/documents/d1?tab=obligations', tenantId: 'w1' });
  });

  it('opens the obligations of the document whose fields changed', () => {
    expect(
      notificationTarget({ kind: LiveEventKind.ObligationChanges, subjectId: 'd1', tenantId: 'w1' }),
    ).toEqual({ path: '/documents/d1?tab=obligations', tenantId: 'w1' });
  });
});
