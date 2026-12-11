import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import type { ObligationStatus } from '@/shared/domain/enums';
import { obligationApi, proposalApi } from './api';
import type {
  ObligationCreateInput,
  ObligationListInput,
  ObligationProposalApproveInput,
  ObligationProposalListInput,
  ObligationProposalUpdateInput,
  ObligationUpdateInput,
} from './types';

export const obligationKeys = {
  all: (tenantId: string) => ['obligations', tenantId] as const,
  list: (tenantId: string, input: ObligationListInput) => ['obligations', tenantId, 'list', input] as const,
  report: (tenantId: string) => ['obligations', tenantId, 'report'] as const,
  document: (tenantId: string, documentId: string) =>
    ['obligations', tenantId, 'document', documentId] as const,
  proposals: (tenantId: string, input: ObligationProposalListInput) =>
    ['obligations', tenantId, 'proposals', input] as const,
  documentProposals: (tenantId: string, documentId: string) =>
    ['obligations', tenantId, 'proposals', 'document', documentId] as const,
};

export const useProposals = (input: ObligationProposalListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: obligationKeys.proposals(tenantId, input),
    queryFn: () => proposalApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};

export const useDocumentProposals = (documentId: string, enabled = true) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: obligationKeys.documentProposals(tenantId, documentId),
    queryFn: () => proposalApi.byDocument(tenantId, documentId),
    enabled,
  });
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

export const useUpdateProposal = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; input: ObligationProposalUpdateInput }) =>
      proposalApi.update(tenantId, input.id, input.input),
    t('suggestions.saved'),
  );
};

export const useDecideProposal = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; decision: 'flag' | 'reject'; note: string | null }) =>
      input.decision === 'flag'
        ? proposalApi.flag(tenantId, input.id, input.note)
        : proposalApi.reject(tenantId, input.id, input.note),
    t('suggestions.decided'),
  );
};

/** Approval creates the obligation: obligation lists and the dashboard change with it. */
export const useApproveProposal = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; input: ObligationProposalApproveInput }) =>
      proposalApi.approve(tenantId, input.id, input.input),
    t('suggestions.approved'),
  );
};

/** Accepting carries out what the contract fields call for; declining keeps the date and is not asked again. */
export const useDecideObligationChange = () => {
  const { t } = useTranslation();
  return useObligationMutation(
    (tenantId, input: { id: string; accept: boolean }) =>
      input.accept
        ? obligationApi.acceptChange(tenantId, input.id)
        : obligationApi.declineChange(tenantId, input.id),
    t('obligations.change.decided'),
  );
};
