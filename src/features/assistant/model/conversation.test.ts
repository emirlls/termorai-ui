import { describe, expect, it } from 'vitest';
import { AnswerStatus, MessageRole } from '@/shared/domain/enums';
import type { ConversationMessage } from '../types';
import { hasPendingAnswer, splitCitations } from './conversation';

describe('splitCitations', () => {
  it('separates citation markers from the text', () => {
    expect(splitCitations('Bildirim süresi 15 gündür [S1][S2].')).toEqual([
      { kind: 'text', text: 'Bildirim süresi 15 gündür ' },
      { kind: 'citation', label: 'S1' },
      { kind: 'citation', label: 'S2' },
      { kind: 'text', text: '.' },
    ]);
  });

  it('keeps text without markers whole', () => {
    expect(splitCitations('Yeterli kanıt yok.')).toEqual([{ kind: 'text', text: 'Yeterli kanıt yok.' }]);
  });
});

describe('hasPendingAnswer', () => {
  const message = (role: MessageRole, status: AnswerStatus) => ({ role, status }) as ConversationMessage;

  it('waits while an answer is queued or being written', () => {
    expect(
      hasPendingAnswer([
        message(MessageRole.User, AnswerStatus.Completed),
        message(MessageRole.Assistant, AnswerStatus.Processing),
      ]),
    ).toBe(true);
    expect(hasPendingAnswer([message(MessageRole.Assistant, AnswerStatus.Failed)])).toBe(false);
  });
});
