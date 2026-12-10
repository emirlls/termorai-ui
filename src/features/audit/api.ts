import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { AuditEntry, AuditEntryListInput } from './types';

export const auditApi = {
  list: (tenantId: string, params: AuditEntryListInput) =>
    api.get<PagedResult<AuditEntry>>(`${TERMORAI}/audit-entries`, { tenantId, params }),
};
