import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useTenantId } from '@/features/workspaces/queries';
import type { RiskFindingStatus } from '@/shared/domain/enums';
import { riskApi } from './api';
import type { RiskFindingListInput, RiskRuleUpdateInput } from './types';

export const riskKeys = {
  all: (tenantId: string) => ['risks', tenantId] as const,
  list: (tenantId: string, input: RiskFindingListInput) => ['risks', tenantId, 'list', input] as const,
  document: (tenantId: string, documentId: string) => ['risks', tenantId, 'document', documentId] as const,
  rules: (tenantId: string) => ['risks', tenantId, 'rules'] as const,
};

export const useFindings = (input: RiskFindingListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: riskKeys.list(tenantId, input),
    queryFn: () => riskApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};

export const useDocumentFindings = (documentId: string) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: riskKeys.document(tenantId, documentId),
    queryFn: () => riskApi.byDocument(tenantId, documentId),
  });
};

const useFindingMutation = <T>(
  mutationFn: (tenantId: string, input: T) => Promise<unknown>,
  message: string,
) => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => mutationFn(tenantId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: riskKeys.all(tenantId) });
      void queryClient.invalidateQueries({ queryKey: ['dashboard', tenantId] });
    },
    meta: { successMessage: message },
  });
};

export const useUpdateFindingStatus = () => {
  const { t } = useTranslation();
  return useFindingMutation(
    (tenantId, input: { id: string; status: RiskFindingStatus; comment: string | null }) =>
      riskApi.updateStatus(tenantId, input.id, input.status, input.comment),
    t('findings.statusChanged'),
  );
};

export const useAssignFinding = () => {
  const { t } = useTranslation();
  return useFindingMutation(
    (tenantId, input: { id: string; assigneeUserId: string | null }) =>
      riskApi.assign(tenantId, input.id, input.assigneeUserId),
    t('findings.assigned'),
  );
};

export const useRiskRules = () => {
  const tenantId = useTenantId();
  return useQuery({ queryKey: riskKeys.rules(tenantId), queryFn: () => riskApi.rules(tenantId) });
};

export const useUpdateRiskRule = () => {
  const tenantId = useTenantId();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RiskRuleUpdateInput }) =>
      riskApi.updateRule(tenantId, id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: riskKeys.rules(tenantId) }),
    meta: { successMessage: t('rules.saved') },
  });
};
