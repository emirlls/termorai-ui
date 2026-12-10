import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import type { ChangeType } from '@/shared/domain/enums';
import { comparisonApi } from './api';
import type { ComparisonInput } from './types';

export const comparisonKeys = {
  document: (tenantId: string, documentId: string) => ['comparison', tenantId, documentId] as const,
  pair: (tenantId: string, documentId: string, input: ComparisonInput) =>
    ['comparison', tenantId, documentId, input] as const,
};

export const useComparison = (documentId: string, input: ComparisonInput | null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: comparisonKeys.pair(tenantId, documentId, input ?? { baseVersionId: '', targetVersionId: '' }),
    queryFn: () => comparisonApi.compare(tenantId, documentId, input!),
    enabled: !!input && input.baseVersionId !== input.targetVersionId,
    retry: false,
  });
};

export const useMarkChangeReviewed = (documentId: string) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: (input: {
      baseVersionId: string;
      targetVersionId: string;
      changeKey: string;
      changeType: ChangeType;
      note: string | null;
    }) => comparisonApi.markReviewed(tenantId, documentId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: comparisonKeys.document(tenantId, documentId) }),
    meta: { successMessage: t('compare.markedReviewed') },
  });
};
