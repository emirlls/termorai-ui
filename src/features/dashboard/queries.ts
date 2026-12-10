import { useQuery } from '@tanstack/react-query';
import { useTenantId } from '@/features/workspaces/queries';
import { dashboardApi } from './api';

export const useDashboard = () => {
  const tenantId = useTenantId();
  return useQuery({ queryKey: ['dashboard', tenantId], queryFn: () => dashboardApi.get(tenantId) });
};
