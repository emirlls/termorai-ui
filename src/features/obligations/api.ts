import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { ObligationStatus } from '@/shared/domain/enums';
import type {
  Obligation,
  ObligationCreateInput,
  ObligationListInput,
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
  assign: (tenantId: string, id: string, assigneeUserId: string | null) =>
    api.put<Obligation>(`${TERMORAI}/obligations/${id}/assignee`, { assigneeUserId }, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete<void>(`${TERMORAI}/obligations/${id}`, { tenantId }),
};
