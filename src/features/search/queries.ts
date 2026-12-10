import { useQuery } from '@tanstack/react-query';
import { useTenantId } from '@/features/workspaces/queries';
import { searchApi } from './api';
import type { SearchRequest } from './types';

export const useSearch = (input: SearchRequest | null) => {
  const tenantId = useTenantId();
  return useQuery({
    queryKey: ['search', tenantId, input],
    queryFn: () => searchApi.search(tenantId, input!),
    enabled: !!input && input.query.trim().length > 0,
    staleTime: 30_000,
  });
};
