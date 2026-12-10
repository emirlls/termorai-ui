import { TERMORAI, api } from '@/shared/api/http';
import type { SearchRequest, SearchResponse } from './types';

export const searchApi = {
  /** Searches only the documents the caller may read; a POST keeps the query out of URLs and logs. */
  search: (tenantId: string, input: SearchRequest) =>
    api.post<SearchResponse>(`${TERMORAI}/search`, input, { tenantId }),
};
