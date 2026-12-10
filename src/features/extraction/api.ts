import { TERMORAI, api } from '@/shared/api/http';
import type { DocumentExtraction, ExtractedField, FieldReviewInput } from './types';

export const extractionApi = {
  /** The current version's fields and clauses unless a version is named. */
  get: (tenantId: string, documentId: string, versionId?: string | null) =>
    api.get<DocumentExtraction>(`${TERMORAI}/documents/${documentId}/extraction`, {
      tenantId,
      params: versionId ? { versionId } : undefined,
    }),
  /** Confirm, correct or reject a value; the API evaluates the risk rules again afterwards. */
  review: (tenantId: string, fieldId: string, input: FieldReviewInput) =>
    api.post<ExtractedField>(`${TERMORAI}/extracted-fields/${fieldId}/review`, input, { tenantId }),
};
