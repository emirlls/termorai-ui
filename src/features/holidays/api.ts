import { TERMORAI, api } from '@/shared/api/http';
import type { Holiday } from './types';

export const holidayApi = {
  list: (tenantId: string, year: number) =>
    api.get<Holiday[]>(`${TERMORAI}/holidays`, { tenantId, params: { year } }),
  create: (tenantId: string, input: { date: string; name: string }) =>
    api.post<Holiday>(`${TERMORAI}/holidays`, input, { tenantId }),
  remove: (tenantId: string, id: string) => api.delete<void>(`${TERMORAI}/holidays/${id}`, { tenantId }),
  /** Turkey's fixed-date public holidays of the year; religious holidays move and are added by hand. */
  addNational: (tenantId: string, year: number) =>
    api.post<Holiday[]>(`${TERMORAI}/holidays/national/${year}`, undefined, { tenantId }),
};
