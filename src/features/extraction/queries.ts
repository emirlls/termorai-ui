import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import { extractionApi } from './api';
import type { FieldReviewInput } from './types';

export const extractionKeys = {
  document: (tenantId: string, documentId: string) => ['extraction', tenantId, documentId] as const,
};

export const useExtraction = (documentId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: extractionKeys.document(tenantId, documentId),
    queryFn: () => extractionApi.get(tenantId, documentId),
  });
};

export const useReviewField = (documentId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ fieldId, input }: { fieldId: string; input: FieldReviewInput }) =>
      extractionApi.review(tenantId, fieldId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: extractionKeys.document(tenantId, documentId) });
      // A reviewed value feeds the risk rules again and the overview's upcoming dates.
      void queryClient.invalidateQueries({ queryKey: ['risks', tenantId] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: t('fields.reviewed') },
  });
};
