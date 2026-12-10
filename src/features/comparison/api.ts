import { TERMORAI, api } from '@/shared/api/http';
import type { ChangeType } from '@/shared/domain/enums';
import type { ComparisonInput, VersionComparison } from './types';

export const comparisonApi = {
  /** 409 while either version is not indexed yet. */
  compare: (tenantId: string, documentId: string, params: ComparisonInput) =>
    api.get<VersionComparison>(`${TERMORAI}/documents/${documentId}/comparison`, { tenantId, params }),
  markReviewed: (
    tenantId: string,
    documentId: string,
    input: {
      baseVersionId: string;
      targetVersionId: string;
      changeKey: string;
      changeType: ChangeType;
      note: string | null;
    },
  ) => api.post<void>(`${TERMORAI}/documents/${documentId}/comparison/reviews`, input, { tenantId }),
};
