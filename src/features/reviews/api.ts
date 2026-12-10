import { TERMORAI, api } from '@/shared/api/http';
import type { PagedResult } from '@/shared/api/types';
import type { ReviewTaskStatus } from '@/shared/domain/enums';
import type { ReviewTask, ReviewTaskCreateInput, ReviewTaskDetail, ReviewTaskListInput } from './types';

const BASE = `${TERMORAI}/review-tasks`;

export const reviewApi = {
  list: (tenantId: string, params: ReviewTaskListInput) =>
    api.get<PagedResult<ReviewTask>>(BASE, { tenantId, params }),
  get: (tenantId: string, id: string) => api.get<ReviewTaskDetail>(`${BASE}/${id}`, { tenantId }),
  create: (tenantId: string, input: ReviewTaskCreateInput) =>
    api.post<ReviewTaskDetail>(BASE, input, { tenantId }),
  assign: (tenantId: string, id: string, input: { assigneeUserId: string | null; dueDate: string | null }) =>
    api.put<ReviewTaskDetail>(`${BASE}/${id}/assignee`, input, { tenantId }),
  transition: (tenantId: string, id: string, input: { status: ReviewTaskStatus; note: string | null }) =>
    api.post<ReviewTaskDetail>(`${BASE}/${id}/transitions`, input, { tenantId }),
  comment: (tenantId: string, id: string, text: string) =>
    api.post<ReviewTaskDetail>(`${BASE}/${id}/comments`, { text }, { tenantId }),
};
