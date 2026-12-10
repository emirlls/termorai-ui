import { TERMORAI, api } from '@/shared/api/http';
import type { Dashboard } from './types';

export const dashboardApi = {
  get: (tenantId: string) => api.get<Dashboard>(`${TERMORAI}/dashboard`, { tenantId }),
};
