import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTenantId } from '@/features/workspaces/queries';
import { auditApi } from './api';
import type { AuditEntryListInput } from './types';

export const useAuditEntries = (input: AuditEntryListInput) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['audit', tenantId, input],
    queryFn: () => auditApi.list(tenantId, input),
    placeholderData: keepPreviousData,
  });
};
