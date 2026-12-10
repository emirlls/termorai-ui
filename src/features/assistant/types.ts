import type { AnswerStatus, ConversationScope, MessageRole } from '@/shared/domain/enums';

export interface Conversation {
  id: string;
  scope: ConversationScope;
  /** Null for a workspace thread. */
  collectionId: string | null;
  documentId: string | null;
  title: string;
  messageCount: number;
  lastMessageAt: string;
}

export interface Citation {
  /** The marker the answer uses, e.g. S1 for "[S1]". */
  label: string;
  chunkId: string;
  documentId: string;
  documentVersionId: string;
  documentTitle: string | null;
  pageNumber: number | null;
  sectionHeading: string | null;
  quote: string;
}

export interface ConversationMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: AnswerStatus;
  /** The sources did not support an answer; the content says so instead of guessing. */
  insufficientEvidence: boolean;
  /** The answer cites a document the user can no longer read; content and citations are left out. */
  contentWithheld: boolean;
  failureCode: string | null;
  model: string | null;
  promptVersion: string | null;
  creationTime: string;
  citations: Citation[];
}

export interface ConversationDetail {
  conversation: Conversation;
  messages: ConversationMessage[];
}

export interface ConversationCreateInput {
  scope: ConversationScope;
  documentId?: string | null;
  collectionId?: string | null;
  question: string;
}
