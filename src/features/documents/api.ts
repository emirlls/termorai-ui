import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type {
  ContractDocument,
  ContractDocumentDetail,
  DocumentListInput,
  DocumentPages,
  ProcessingRun,
} from './types';

const BASE = `${TERMORAI}/documents`;

export const documentApi = {
  /** Documents of the collections the caller may read; the API leaves the others out entirely. */
  list: (tenantId: string, params: DocumentListInput) =>
    api.get<PagedResult<ContractDocument>>(BASE, { tenantId, params }),
  get: (tenantId: string, id: string) => api.get<ContractDocumentDetail>(`${BASE}/${id}`, { tenantId }),
  upload: (tenantId: string, input: { collectionId: string; title: string | null; file: File }) => {
    const form = new FormData();
    form.append('collectionId', input.collectionId);
    if (input.title) form.append('title', input.title);
    form.append('file', input.file);
    return api.upload<ContractDocumentDetail>(BASE, form, { tenantId });
  },
  uploadVersion: (tenantId: string, id: string, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.upload<ContractDocumentDetail>(`${BASE}/${id}/versions`, form, { tenantId });
  },
  download: (tenantId: string, id: string, versionId: string) =>
    api.download(`${BASE}/${id}/versions/${versionId}/file`, { tenantId }),
  getPages: (tenantId: string, id: string, versionId: string) =>
    api.get<DocumentPages>(`${BASE}/${id}/versions/${versionId}/pages`, { tenantId }),
  archive: (tenantId: string, id: string) => api.post<void>(`${BASE}/${id}/archive`, undefined, { tenantId }),
  retry: (tenantId: string, id: string) =>
    api.post<ProcessingRun>(`${BASE}/${id}/retry`, undefined, { tenantId }),
};
