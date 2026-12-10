import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import { pollWhile } from '@/shared/lib/polling';
import { assistantApi } from './api';
import { hasPendingAnswer } from './model/conversation';
import type { ConversationCreateInput, ConversationDetail } from './types';

export const assistantKeys = {
  all: (tenantId: string) => ['conversations', tenantId] as const,
  list: (tenantId: string) => ['conversations', tenantId, 'list'] as const,
  detail: (tenantId: string, id: string) => ['conversations', tenantId, 'detail', id] as const,
};

export const useConversations = () => {
  const tenantId = useTenantId();
  return useQuery({ queryKey: assistantKeys.list(tenantId), queryFn: () => assistantApi.list(tenantId) });
};

export const useConversation = (id: string | undefined) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: assistantKeys.detail(tenantId, id ?? ''),
    queryFn: () => assistantApi.get(tenantId, id!),
    enabled: !!id,
    // The answer's live event reaches the asker; without the stream the conversation polls until it is written.
    refetchInterval: pollWhile<ConversationDetail>((detail) => hasPendingAnswer(detail.messages)),
  });
};

const useStoreConversation = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return (detail: ConversationDetail) => {
    queryClient.setQueryData(assistantKeys.detail(tenantId, detail.conversation.id), detail);
    void queryClient.invalidateQueries({ queryKey: assistantKeys.list(tenantId) });
  };
};

export const useStartConversation = () => {
  const tenantId = useTenantId();
  const store = useStoreConversation();
  return useMutation({
    mutationFn: (input: ConversationCreateInput) => assistantApi.create(tenantId, input),
    onSuccess: store,
  });
};

export const useAskQuestion = (id: string) => {
  const tenantId = useTenantId();
  const store = useStoreConversation();
  return useMutation({
    mutationFn: (question: string) => assistantApi.ask(tenantId, id, question),
    onSuccess: store,
  });
};

export const useDeleteConversation = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (id: string) => assistantApi.remove(tenantId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: assistantKeys.list(tenantId) }),
    meta: { successMessage: t('assistant.deleted') },
  });
};
