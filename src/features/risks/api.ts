import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { RiskFindingStatus } from '@/shared/domain/enums';
import type { RiskFinding, RiskFindingListInput, RiskRule, RiskRuleUpdateInput } from './types';

export const riskApi = {
  list: (tenantId: string, params: RiskFindingListInput) =>
    api.get<PagedResult<RiskFinding>>(`${TERMORAI}/risk-findings`, { tenantId, params }),
  byDocument: (tenantId: string, documentId: string) =>
    api.get<RiskFinding[]>(`${TERMORAI}/documents/${documentId}/risk-findings`, { tenantId }),
  updateStatus: (tenantId: string, id: string, status: RiskFindingStatus, comment: string | null) =>
    api.put<RiskFinding>(`${TERMORAI}/risk-findings/${id}/status`, { status, comment }, { tenantId }),
  assign: (tenantId: string, id: string, assigneeUserId: string | null) =>
    api.put<RiskFinding>(`${TERMORAI}/risk-findings/${id}/assignee`, { assigneeUserId }, { tenantId }),
  rules: (tenantId: string) => api.get<RiskRule[]>(`${TERMORAI}/risk-rules`, { tenantId }),
  updateRule: (tenantId: string, id: string, input: RiskRuleUpdateInput) =>
    api.put<RiskRule>(`${TERMORAI}/risk-rules/${id}`, input, { tenantId }),
};
