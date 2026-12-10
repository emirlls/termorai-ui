import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { Collection, CollectionListInput, CollectionMember, CollectionSaveInput } from './types';

const BASE = `${TERMORAI}/collections`;

export const collectionApi = {
  /** Only the collections the caller may read: all of them with Collections.ViewAll, else their own. */
  list: (tenantId: string, params: CollectionListInput) =>
    api.get<PagedResult<Collection>>(BASE, { tenantId, params }),
  get: (tenantId: string, id: string) => api.get<Collection>(`${BASE}/${id}`, { tenantId }),
  create: (tenantId: string, input: CollectionSaveInput) => api.post<Collection>(BASE, input, { tenantId }),
  update: (tenantId: string, id: string, input: CollectionSaveInput) =>
    api.put<Collection>(`${BASE}/${id}`, input, { tenantId }),
  archive: (tenantId: string, id: string) => api.post<void>(`${BASE}/${id}/archive`, undefined, { tenantId }),
  getMembers: (tenantId: string, id: string) =>
    api.get<CollectionMember[]>(`${BASE}/${id}/members`, { tenantId }),
  /** Replaces the member list as a whole. */
  setMembers: (tenantId: string, id: string, userIds: string[]) =>
    api.put<CollectionMember[]>(`${BASE}/${id}/members`, { userIds }, { tenantId }),
};
