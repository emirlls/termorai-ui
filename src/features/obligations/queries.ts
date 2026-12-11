import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import type { ObligationStatus } from '@/shared/domain/enums';
import { obligationApi } from './api';
import type { ObligationCreateInput, ObligationListInput, ObligationUpdateInput } from './types';

export const obligationKeys = {
  all: (tenantId: string) => ['obligations', tenantId] as const,
  list: (tenantId: string, input: ObligationListInput) => ['obligations', tenantId, 'list', input] as const,
  report: (tenantId: string) => ['obligations', tenantId, 'report'] as const,
  document: (tenantId: string, documentId: string) =>
    ['obligations', tenantId, 'document', documentId] as const,
};

export const useObligations = (input: ObligationListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: obligationKeys.list(tenantId, input),
    queryFn: () => obligationApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};

export const useObligationReport = () => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: obligationKeys.report(tenantId),
    queryFn: () => obligationApi.report(tenantId),
  });
};

export const useDocumentObligations = (documentId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: obligationKeys.document(tenantId, documentId),
    queryFn: () => obligationApi.byDocument(tenantId, documentId),
  });
};

const useObligationMutation = <T>(
  mutationFn: (tenantId: string, input: T) => Promise<unknown>,
  message: string,
) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => mutationFn(tenantId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: obligationKeys.all(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: message },
  });
};

export const useCreateObligation = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: ObligationCreateInput) => obligationApi.create(tenantId, input),
    t('obligations.created'),
  );
};

export const useUpdateObligation = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; input: ObligationUpdateInput }) =>
      obligationApi.update(tenantId, input.id, input.input),
    t('obligations.saved'),
  );
};

export const useUpdateObligationStatus = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; status: ObligationStatus; note: string | null }) =>
      obligationApi.updateStatus(tenantId, input.id, input.status, input.note),
    t('obligations.statusChanged'),
  );
};

export const useAssignObligation = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; assigneeUserIds: string[] }) =>
      obligationApi.assign(tenantId, input.id, input.assigneeUserIds),
    t('obligations.assigned'),
  );
};

export const useAddEvidence = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; file: File }) =>
      obligationApi.addEvidence(tenantId, input.id, input.file),
    t('obligations.evidenceAdded'),
  );
};

export const useRemoveEvidence = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; evidenceId: string }) =>
      obligationApi.removeEvidence(tenantId, input.id, input.evidenceId),
    t('obligations.evidenceRemoved'),
  );
};

export const useDeleteObligation = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, id: string) => obligationApi.remove(tenantId, id),
    t('obligations.deleted'),
  );
};
