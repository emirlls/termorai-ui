import { TERMORAI, api } from '@/shared/api/http';
import type { Conversation, ConversationCreateInput, ConversationDetail } from './types';

const BASE = `${TERMORAI}/conversations`;

/** Conversations belong to the user who started them; the answer is written in the background. */
export const assistantApi = {
  list: (tenantId: string, documentId?: string | null) =>
    api.get<Conversation[]>(BASE, { tenantId, params: documentId ? { documentId } : undefined }),
  get: (tenantId: string, id: string) => api.get<ConversationDetail>(`${BASE}/${id}`, { tenantId }),
  create: (tenantId: string, input: ConversationCreateInput) =>
    api.post<ConversationDetail>(BASE, input, { tenantId }),
  ask: (tenantId: string, id: string, question: string) =>
    api.post<ConversationDetail>(`${BASE}/${id}/questions`, { question }, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete(`${BASE}/${id}`, { tenantId }),
};
