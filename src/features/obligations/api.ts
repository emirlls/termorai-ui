import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { ObligationStatus } from '@/shared/domain/enums';
import type {
  Obligation,
  ObligationChangeResult,
  ObligationCreateInput,
  ObligationEvidence,
  ObligationListInput,
  ObligationProposal,
  ObligationProposalApproveInput,
  ObligationProposalListInput,
  ObligationProposalUpdateInput,
  ObligationReport,
  ObligationUpdateInput,
} from './types';

export const obligationApi = {
  list: (tenantId: string, params: ObligationListInput) =>
    api.get<PagedResult<Obligation>>(`${TERMORAI}/obligations`, { tenantId, params }),
  report: (tenantId: string) => api.get<ObligationReport>(`${TERMORAI}/obligations/report`, { tenantId }),
  byDocument: (tenantId: string, documentId: string) =>
    api.get<Obligation[]>(`${TERMORAI}/documents/${documentId}/obligations`, { tenantId }),
  create: (tenantId: string, input: ObligationCreateInput) =>
    api.post<Obligation>(`${TERMORAI}/obligations`, input, { tenantId }),
  update: (tenantId: string, id: string, input: ObligationUpdateInput) =>
    api.put<Obligation>(`${TERMORAI}/obligations/${id}`, input, { tenantId }),
  updateStatus: (tenantId: string, id: string, status: ObligationStatus, note: string | null) =>
    api.put<Obligation>(`${TERMORAI}/obligations/${id}/status`, { status, note }, { tenantId }),
  acceptChange: (tenantId: string, id: string) =>
    api.post<ObligationChangeResult>(`${TERMORAI}/obligations/${id}/change/accept`, undefined, { tenantId }),
  declineChange: (tenantId: string, id: string) =>
    api.post<Obligation>(`${TERMORAI}/obligations/${id}/change/decline`, undefined, { tenantId }),
  assign: (tenantId: string, id: string, assigneeUserIds: string[]) =>
    api.put<Obligation>(`${TERMORAI}/obligations/${id}/assignee`, { assigneeUserIds }, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete<void>(`${TERMORAI}/obligations/${id}`, { tenantId }),
  addEvidence: (tenantId: string, id: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.upload<ObligationEvidence>(`${TERMORAI}/obligations/${id}/evidence`, form, { tenantId });
  },
  downloadEvidence: (tenantId: string, id: string, evidenceId: string) =>
    api.download(`${TERMORAI}/obligations/${id}/evidence/${evidenceId}/file`, { tenantId }),
  removeEvidence: (tenantId: string, id: string, evidenceId: string) =>
    api.delete<void>(`${TERMORAI}/obligations/${id}/evidence/${evidenceId}`, { tenantId }),
};

export const proposalApi = {
  list: (tenantId: string, params: ObligationProposalListInput) =>
    api.get<PagedResult<ObligationProposal>>(`${TERMORAI}/obligation-proposals`, { tenantId, params }),
  byDocument: (tenantId: string, documentId: string) =>
    api.get<ObligationProposal[]>(`${TERMORAI}/documents/${documentId}/obligation-proposals`, { tenantId }),
  update: (tenantId: string, id: string, input: ObligationProposalUpdateInput) =>
    api.put<ObligationProposal>(`${TERMORAI}/obligation-proposals/${id}`, input, { tenantId }),
  flag: (tenantId: string, id: string, note: string | null) =>
    api.post<ObligationProposal>(`${TERMORAI}/obligation-proposals/${id}/flag`, { note }, { tenantId }),
  reject: (tenantId: string, id: string, note: string | null) =>
    api.post<ObligationProposal>(`${TERMORAI}/obligation-proposals/${id}/reject`, { note }, { tenantId }),
  approve: (tenantId: string, id: string, input: ObligationProposalApproveInput) =>
    api.post<Obligation>(`${TERMORAI}/obligation-proposals/${id}/approve`, input, { tenantId }),
};
