import { AnswerStatus, MessageRole } from '@/shared/domain/enums';
import type { ConversationMessage } from '../types';

/** ConversationConstants in Domain.Shared. */
export const QUESTION_MAX = 2_000;
export const MAX_MESSAGES = 100;

export type AnswerPart = { kind: 'text'; text: string } | { kind: 'citation'; label: string };

/** Splits "… 30 gün [S1][S2]." into text and citation markers. */
export const splitCitations = (answer: string): AnswerPart[] =>
  answer
    .split(/(\[S\d+\])/g)
    .filter(Boolean)
    .map((part) => {
      const marker = /^\[(S\d+)\]$/.exec(part);
      return marker ? { kind: 'citation', label: marker[1]! } : { kind: 'text', text: part };
    });

export const isAnswerPending = (status: AnswerStatus) =>
  status === AnswerStatus.Pending || status === AnswerStatus.Processing;

/** An answer is still being written: the API refuses a new question until it is done. */
export const hasPendingAnswer = (messages: ConversationMessage[]) =>
  messages.some((message) => message.role === MessageRole.Assistant && isAnswerPending(message.status));
